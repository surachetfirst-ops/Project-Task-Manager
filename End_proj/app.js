const express = require('express');
// ลงไว้ Team Management
const session = require('express-session');

const mysql = require('mysql2');
const app = express();

const path = require('path'); // เพิ่มบรรทัดนี้
const multer = require('multer'); // เพิ่มบรรทัดนี้




// --- วางก้อนนี้ก้อนเดียวเท่านั้น ---
app.use(session({
    secret: 'my-super-secret-key-2026', 
    resave: false,
    saveUninitialized: false,
    cookie: { 
        secure: false, 
        httpOnly: true, 
        maxAge: 24 * 60 * 60 * 1000 
    }
}));

// Middleware สำหรับดึงแจ้งเตือนคำเชิญเข้าทีม


app.use((req, res, next) => {
    res.locals.userId = req.session.userId || null;
    res.locals.userName = req.session.userName || 'Guest';
    res.locals.avatarColor = req.session.avatarColor || '#6366f1';
    
    // กำหนดค่าเริ่มต้นเป็นว่างไว้ เพื่อไม่ให้ Sidebar พังถ้าบางหน้าลืมส่งค่ามา
    res.locals.currentPage = ''; 
    next();
});

app.use((req, res, next) => {
    if (req.session && req.session.userId) {
        const sqlNotif = `
            SELECT tm.TeamID, t.TeamName, u.Name AS LeaderName, tm.IsRead, tm.Invited_At
            FROM team_member tm
            INNER JOIN team t ON tm.TeamID = t.TeamID
            INNER JOIN user u ON t.LeaderID = u.UserID
            WHERE tm.UserID = ? 
            AND tm.Status = 'Pending' 
            ORDER BY tm.Invited_At DESC
        `;
        
        db.query(sqlNotif, [req.session.userId], (err, results) => {
            if (err) {
                res.locals.notifications = [];
                res.locals.unreadCount = 0;
            } else {
                res.locals.notifications = results || [];
                // ✅ คำนวณหาจำนวนที่ยังไม่ได้อ่านเพื่อไปแสดงบน Badge
                res.locals.unreadCount = results.filter(n => n.IsRead === 0).length;
            }
            next();
        });
    } else {
        res.locals.notifications = [];
        res.locals.unreadCount = 0;
        next();
    }
});

// จากนั้นค่อยเป็นพวก multer, app.set, และ Routes ต่างๆ...


// ตั้งค่าการเก็บไฟล์รูปภาพ
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'public/uploads/avatars/') // ตรวจสอบว่ามีโฟลเดอร์นี้ในโปรเจกต์แล้ว
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'avatar-' + uniqueSuffix + path.extname(file.originalname))
    }
});
const upload = multer({ storage: storage });

// --- 1. การตั้งค่า View Engine และ Middleware ---
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true })); // สำหรับรับค่าจาก Form Login
app.use(express.json());                         // สำหรับรับค่า JSON จาก Fetch API (บันทึก Skills)
app.use(express.static('public'));               // สำหรับเรียกใช้ไฟล์ CSS/JS ในโฟลเดอร์ public

// --- 2. การเชื่อมต่อฐานข้อมูล MySQL ---
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '1234', // *** ตรวจสอบรหัสผ่าน MySQL ของคุณ ***
    database: 'PTMS_DB'
});

db.connect((err) => {
    if (err) {
        console.error('Error connecting to MySQL:', err);
        return;
    }
    console.log('PTMS Database Connected!');
});


// API สำหรับทำเครื่องหมายว่าอ่านแจ้งเตือนทั้งหมดแล้ว
app.post('/api/notifications/read-all', (req, res) => {
    const userId = req.session.userId;
    if (!userId) return res.status(401).json({ success: false });

    const sqlUpdate = `UPDATE team_member SET IsRead = 1 WHERE UserID = ? AND Status = 'Pending'`;
    
    db.query(sqlUpdate, [userId], (err, result) => {
        if (err) {
            console.error(err);
            return res.json({ success: false });
        }
        res.json({ success: true });
    });
});

// --- 3. เส้นทาง (Routes) ---



// 3.1 หน้า Login
app.get('/login', (req, res) => {
    res.render('login', { error: null });
});

app.post('/login', (req, res) => {
    const { username, password } = req.body;
    const sql = 'SELECT * FROM User WHERE Username = ? AND Password = ? AND Acc_Status = "Active"';
    
    db.query(sql, [username, password], (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).send("Internal Server Error");
        }

        if (results.length > 0) {
            const user = results[0];

            // ✅ 1. เก็บข้อมูลลง Session (บัตรผ่านเข้าออกทุกหน้า)
            req.session.userId = user.UserID;
            req.session.userName = user.Name;
            req.session.avatarColor = user.AvatarColor;

            // ✅ 2. เปลี่ยนจากการส่งค่าผ่าน URL เป็นการ redirect ไปหน้า Dashboard ตรงๆ
            // ระบบจะจำค่าจาก Session เอง ไม่ต้องฝากไปกับ URL แล้วครับ
            res.redirect('/dashboard'); 
            
        } else {
            res.render('login', { error: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง หรือบัญชีถูกระงับ' });
        }
    });
});

// 3.2 หน้า Dashboard
// --- 3.2 หน้า Dashboard ---
app.get('/dashboard', (req, res) => {
    // ดึงค่าจาก Session แทน URL
    const userid = req.session.userId; 
    
    if (!userid) return res.redirect('/login');

    // แก้ไข SQL ให้ดึง AvatarColor มาด้วย
    const userSql = 'SELECT Name, AvatarColor FROM User WHERE UserID = ?';
    const projectSql = 'SELECT * FROM Project WHERE Owner_User_ID = ?';

    db.query(userSql, [userid], (err, userResults) => {
        if (err) throw err;
        
        const user = (userResults.length > 0) ? userResults[0] : {};
        const name = user.Name || "User";
        const userColor = user.AvatarColor || "#6366f1"; // กำหนดค่า Default ถ้าใน DB เป็น NULL

        db.query(projectSql, [userid], (err, projects) => {
            if (err) throw err;

            res.render('dashboard', { 
                projects: projects, 
                userName: name,
                userId: userid,
                avatarColor: userColor, // <--- ต้องเพิ่มตัวแปรนี้ส่งไปให้ Dashboard ด้วย!
                currentPage: 'dashboard' 
            });
        });
    });
});

// --- 3.3 หน้า Profile (แก้ไขเพื่อดึงรายชื่อ Skill ทั้งหมดจาก Master) ---
app.get('/profile', (req, res) => {
    const { userid } = req.query;
    if (!userid) return res.redirect('/login');

    // SQL ดึงข้อมูลพนักงาน พร้อมจัดรูปแบบวันที่เริ่มงาน (HireDate)
    const userSql = `
        SELECT u.*, p.PositionName as Role_em,
        DATE_FORMAT(u.HireDate, '%d/%m/%Y') AS HireDateFormatted 
        FROM User u
        LEFT JOIN Position_Master p ON u.PositionID = p.PositionID 
        WHERE u.UserID = ?
    `;

    const userSkillsSql = `
        SELECT sm.SkillName, us.SkillLevel FROM User_Skill us
        JOIN Skill_Master sm ON us.SkillID = sm.SkillID
        WHERE us.UserID = ?
    `;
    
    const allSkillsSql = 'SELECT SkillName FROM Skill_Master ORDER BY SkillName ASC';

    db.query(userSql, [userid], (err, userResults) => {
        if (err) throw err;
        const user = (userResults && userResults.length > 0) ? userResults[0] : {};

        // --- เริ่มต้นการคำนวณ ปี เดือน วัน (Work Duration Logic) ---
        let workDuration = { years: 0, months: 0, days: 0 };
        
        if (user.HireDate) {
            const start = new Date(user.HireDate);
            const end = new Date(); // วันนี้

            let years = end.getFullYear() - start.getFullYear();
            let months = end.getMonth() - start.getMonth();
            let days = end.getDate() - start.getDate();

            // ถ้าจำนวนวันติดลบ ให้ไปยืมวันจากเดือนที่แล้ว
            if (days < 0) {
                months--;
                const lastMonth = new Date(end.getFullYear(), end.getMonth(), 0).getDate();
                days += lastMonth;
            }

            // ถ้าจำนวนเดือนติดลบ ให้ไปยืมเดือนจากปีที่แล้ว
            if (months < 0) {
                years--;
                months += 12;
            }
            workDuration = { years, months, days };
        }

        db.query(userSkillsSql, [userid], (err, skillResults) => {
            if (err) throw err;
            const levelMap = { 1: 'Beginner', 2: 'Intermediate', 3: 'Advanced', 4: 'Expert' };
            const userSkillsDetailed = skillResults.map(s => ({
                SkillName: s.SkillName,
                LevelLabel: levelMap[s.SkillLevel] || 'Beginner'
            }));

            db.query(allSkillsSql, (err, allSkillsResults) => {
                if (err) throw err;
                res.render('profile', { 
                    userData: user,
                    userName: user.Name || "ผู้ใช้งาน",
                    avatarColor: user.AvatarColor,
                    userSkillsDetailed: userSkillsDetailed,
                    allSkillsList: allSkillsResults.map(s => s.SkillName),
                    userId: userid,
                    workDuration: workDuration, // ✅ ส่งก้อนข้อมูล ปี เดือน วัน ไป
                    currentPage: 'profile'
                });
            });
        });
    });
});

// --- 4. API สำหรับบันทึก Skill (เรียกใช้ผ่าน JavaScript fetch ใน profile.ejs) ---
// --- 4. API สำหรับบันทึก Skill (รองรับ Step 2: Skill + Level) ---
app.post('/api/save-skills', (req, res) => {
    // ตอนนี้ skills จะเป็น Array ของ Object: [{ name: 'MySQL', level: 2 }, ...]
    const { userId, skills } = req.body; 

    if (!userId) return res.status(400).json({ success: false, message: 'Missing UserID' });

    // 1. ลบข้อมูลเดิมในตาราง User_Skill (อ้างอิงตาม Diagram)
    const deleteSql = 'DELETE FROM User_Skill WHERE UserID = ?';
    
    db.query(deleteSql, [userId], (err) => {
        if (err) {
            console.error('MySQL Delete Error:', err);
            return res.status(500).json({ success: false });
        }

        // ถ้าไม่มีสกิลถูกเลือกเลย ให้จบการทำงาน
        if (!skills || skills.length === 0) {
            return res.json({ success: true });
        }

        // 2. ค้นหา SkillID จากรายชื่อ Skill ที่ส่งมา
        const skillNames = skills.map(s => s.name);
        const findIdsSql = 'SELECT SkillID, SkillName FROM Skill_Master WHERE SkillName IN (?)';
        
        db.query(findIdsSql, [skillNames], (err, results) => {
            if (err) {
                console.error('MySQL Select Error:', err);
                return res.status(500).json({ success: false });
            }

            if (results.length > 0) {
                // 3. เตรียมข้อมูลบันทึก (Map ข้อมูลให้ตรงกับ Level ที่ User เลือกมา)
                const insertSql = 'INSERT INTO User_Skill (UserID, SkillID, SkillLevel, ExperienceYear) VALUES ?';
                
                const values = results.map(row => {
                    // ค้นหา Object ใน skills ที่มีชื่อตรงกับ SkillName ใน DB เพื่อเอาค่า level
                    const userSkillChoice = skills.find(s => s.name === row.SkillName);
                    return [
                        userId, 
                        row.SkillID, 
                        userSkillChoice ? userSkillChoice.level : 1, // ใช้ level จากหน้าบ้าน หรือ 1 ถ้าหาไม่เจอ
                        0 // ExperienceYear: ค่าเริ่มต้น
                    ];
                });

                db.query(insertSql, [values], (err) => {
                    if (err) {
                        console.error('MySQL Insert Error:', err);
                        return res.status(500).json({ success: false });
                    }
                    res.json({ success: true });
                });
            } else {
                res.json({ success: true });
            }
        });
    });
});

// แก้ไข Route นี้เพื่อรองรับไฟล์ (upload.single)
app.post('/api/update-profile', upload.single('avatarFile'), (req, res) => {
    const { userId, fullName, email, tel, avatarColor } = req.body;
    
    // 1. เตรียมตัวแปรสำหรับ SQL และค่า Parameter
    let sql = `UPDATE User SET Name = ?, Email = ?, Tel = ?`;
    let params = [fullName, email, tel];

    // 2. ตรวจสอบว่าต้องอัปเดตรูปภาพ/สี หรือไม่?
    let finalAvatarValue = null;

    if (req.file) {
        // กรณีอัปโหลดรูปใหม่
        finalAvatarValue = req.file.filename;
    } else if (avatarColor && avatarColor !== "") {
        // กรณีเลือกสีใหม่ (และต้องมีค่าส่งมาจริง)
        finalAvatarValue = Array.isArray(avatarColor) ? avatarColor[0] : avatarColor;
    }

    // 3. ถ้ามีค่าใหม่ (ไม่ว่าจะรูปหรือสี) ให้เพิ่มเข้าไปในคำสั่ง SQL
    if (finalAvatarValue !== null) {
        sql += `, AvatarColor = ?`;
        params.push(finalAvatarValue);
    }

    // 4. ปิดท้ายคำสั่ง SQL ด้วย WHERE
    sql += ` WHERE UserID = ?`;
    params.push(userId);

    db.query(sql, params, (err, result) => {
        if (err) {
            console.error('SQL Error:', err.sqlMessage);
            return res.status(500).json({ success: false });
        }

        // ✅ อัปเดต Session เฉพาะกรณีที่มีการเปลี่ยนค่าใหม่จริงๆ
        req.session.userName = fullName;
        if (finalAvatarValue !== null) {
            req.session.avatarColor = finalAvatarValue;
        }

        req.session.save(() => {
            res.json({ success: true });
        });
    });
});


// ตัวอย่างการเขียน Route ใน app.js  Team-management // ตัวอย่างการเขียน Route ใน app.js  Team-management // ตัวอย่างการเขียน Route ใน app.js  Team-management // ตัวอย่างการเขียน Route ใน app.js  Team-management
// --- 1. การตั้งค่า Session (วางไว้ด้านบนๆ ของไฟล์ ก่อน Route ต่างๆ) ---





// Middleware: ส่งตัวแปร Session ไปให้ทุกหน้า (Topbar จะได้ไม่พัง)
/*app.use((req, res, next) => {
    res.locals.userId = req.session.userId || null;
    res.locals.userName = req.session.userName || 'Guest';
    res.locals.avatarColor = req.session.avatarColor || '#6366f1';
    next();
}); */

// --- 3.3 หน้าจัดการทีม (ปรับปรุง) ---
app.get('/team-management', (req, res) => {
    const userid = req.session.userId;
    const userRole = req.session.userRole; 
    
    if (!userid) return res.redirect('/login');

    let sqlTeams = "";
    let queryParams = [];

    if (userRole === 'Admin') {
        // 1. ถ้าเป็น Admin: ดึงทุกทีม และใช้คอลัมน์ UpdatedAt มาแสดง
        sqlTeams = `
            SELECT t.*, u.Name as LeaderName, 
            (SELECT COUNT(*) FROM team_member tm2 WHERE tm2.TeamID = t.TeamID AND tm2.Status = 'Active') as TotalMembers,
            DATE_FORMAT(t.UpdatedAt, '%d/%m/%Y %H:%i') AS UpdatedAtDisplay
            FROM team t
            LEFT JOIN user u ON t.LeaderID = u.UserID
        `;
        queryParams = [];
    } else {
        // 2. ถ้าเป็น User ทั่วไป: ดึงเฉพาะทีมที่ตัวเอง Active และใช้คอลัมน์ UpdatedAt มาแสดง
        sqlTeams = `
            SELECT t.*, u.Name as LeaderName, 
            (SELECT COUNT(*) FROM team_member tm2 WHERE tm2.TeamID = t.TeamID AND tm2.Status = 'Active') as TotalMembers,
            DATE_FORMAT(t.UpdatedAt, '%d/%m/%Y %H:%i') AS UpdatedAtDisplay
            FROM team t
            INNER JOIN team_member tm ON t.TeamID = tm.TeamID
            LEFT JOIN user u ON t.LeaderID = u.UserID
            WHERE tm.UserID = ? AND tm.Status = 'Active'
        `;
        queryParams = [userid];
    }

    // --- ส่วนการรัน Query (คงเดิมห้ามลบ) ---
    db.query(sqlTeams, queryParams, (err, teamResults) => {
        if (err) {
            console.error(err);
            return res.status(500).send("Database Error");
        }

        const sqlUsers = "SELECT UserID, Name FROM user WHERE Acc_Status = 'Active'";
        db.query(sqlUsers, (err, userResults) => {
            if (err) throw err;

            res.render('team-management', {
                teams: teamResults,
                users: userResults,
                currentPage: 'team-management',
                
                // ✅ ดึงจาก Session ที่เราเพิ่ง Update ไปในข้อ 1
                userId: req.session.userId,
                userName: req.session.userName,
                avatarColor: req.session.avatarColor 
            });
        });
    });
});

// --- 4. API สำหรับทีม (เพิ่มระบบ Pending Invite) ---

// ดึงสมาชิกในทีม (รวมคนที่เป็น Pending ด้วย)
// ดึงสมาชิกในทีม (ปรับปรุงเพื่อให้ส่ง leaderId กลับไปเช็คสิทธิ์หน้าบ้านได้)
app.get('/api/team-members/:id', (req, res) => {
    const teamId = req.params.id;

    // 1. ดึง LeaderID ของทีมนี้มาก่อนเพื่อระบุตัวตนหัวหน้าทีม
    const sqlTeam = "SELECT LeaderID FROM team WHERE TeamID = ?";
    
    db.query(sqlTeam, [teamId], (err, teamRes) => {
        if (err || teamRes.length === 0) {
            return res.json({ success: false, message: 'ไม่พบข้อมูลทีม' });
        }

        const leaderIdFromDB = teamRes[0].LeaderID;

        // 2. ดึงรายชื่อสมาชิกทั้งหมดในทีม
        const sqlMembers = `
            SELECT u.UserID, u.Name, u.Email, tm.Status,
                   DATE_FORMAT(tm.Joined_At, '%d/%m/%Y') AS Joined_At
            FROM team_member tm
            JOIN user u ON tm.UserID = u.UserID
            WHERE tm.TeamID = ?
            ORDER BY tm.Status ASC, u.Name ASC
        `;

        db.query(sqlMembers, [teamId], (err, results) => {
            if (err) return res.json({ success: false, message: err.message });
            
            // ✅ ส่งทั้งรายชื่อสมาชิก และ leaderId ของทีมนี้กลับไป
            res.json({ 
                success: true, 
                leaderId: leaderIdFromDB, // ต้องมีตัวนี้ ปุ่มหน้าบ้านถึงจะยอมโชว์ครับ
                members: results 
            });
        });
    });
});

// API: ค้นหาสมาชิกด้วย Email สำหรับ Auto-complete
app.get('/api/users/search', (req, res) => {
    const term = req.query.q;
    const teamId = req.query.teamId;
    const myId = req.session.userId;
    let excludeEmails = req.query.excludeEmails || [];

    // ถ้าส่งมาเป็น String ค่าเดียว ให้แปลงเป็น Array
    if (typeof excludeEmails === 'string') {
        excludeEmails = [excludeEmails];
    }

    if (!term) return res.json([]);

    // เตรียมเงื่อนไข SQL สำหรับการยกเว้นอีเมล
    let excludeQuery = "";
    let params = [teamId, `%${term}%`, myId];

    if (excludeEmails.length > 0) {
        // สร้างเครื่องหมาย ? ตามจำนวนอีเมลที่จะตัดออก
        const placeholders = excludeEmails.map(() => '?').join(',');
        excludeQuery = ` AND u.Email NOT IN (${placeholders}) `;
        params = params.concat(excludeEmails);
    }

    const sql = `
        SELECT u.Email as id, u.Email as text 
        FROM user u
        LEFT JOIN team_member tm ON u.UserID = tm.UserID AND tm.TeamID = ?
        WHERE u.Email LIKE ? 
        AND u.Acc_Status = 'Active' 
        AND u.UserID != ?
        AND tm.UserID IS NULL
        ${excludeQuery}
        LIMIT 10
    `;

    db.query(sql, params, (err, results) => {
        if (err) {
            console.error(err);
            return res.json([]);
        }
        res.json(results);
    });
});

// ส่งคำเชิญสมาชิก (Insert เป็น Pending)
app.post('/api/team/invite', (req, res) => {
    const { emails, teamId } = req.body;
    const myId = req.session.userId;

    // 1. ตรวจสอบข้อมูลเบื้องต้น
    if (!emails || !Array.isArray(emails) || emails.length === 0) {
        return res.json({ success: false, message: 'กรุณาระบุอีเมลพนักงาน' });
    }

    // ตรวจสอบสิทธิ์ผู้เชิญ
    const checkPrivilege = "SELECT * FROM team_member WHERE TeamID = ? AND UserID = ? AND Status = 'Active'";
    db.query(checkPrivilege, [teamId, myId], (err, memberCheck) => {
        if (err) return res.json({ success: false, message: 'Database Error' });
        
        if (memberCheck.length === 0 && req.session.userRole !== 'Admin') {
            return res.json({ success: false, message: 'คุณไม่มีสิทธิ์เชิญสมาชิกเข้าทีมนี้' });
        }

        // 2. ค้นหา UserID จาก Email
        const findUsersSql = "SELECT UserID FROM user WHERE Email IN (?) AND Acc_Status = 'Active' AND UserID != ?";
        db.query(findUsersSql, [emails, myId], (err, users) => {
            if (err) return res.json({ success: false, message: 'Database Error' });
            if (users.length === 0) return res.json({ success: false, message: 'ไม่พบผู้ใช้ที่สามารถเชิญได้' });

            // 3. เตรียมข้อมูล Bulk Insert
            const values = users.map(user => [teamId, user.UserID, 'Pending']);
            const sqlInvite = "INSERT IGNORE INTO team_member (TeamID, UserID, Status) VALUES ?";
            
            db.query(sqlInvite, [values], (err, result) => {
                if (err) {
                    console.error(err);
                    return res.json({ success: false, message: 'เกิดข้อผิดพลาดในการบันทึกข้อมูล' });
                }

                // --- 4. อัปเดตเวลาล่าสุดในตารางทีมหลัก (เพื่อให้หน้า Card เปลี่ยนวันที่) ---
                const sqlUpdateTeamTime = "UPDATE team SET UpdatedAt = NOW() WHERE TeamID = ?";
                db.query(sqlUpdateTeamTime, [teamId], (updateErr) => {
                    if (updateErr) console.error('Update Team Time Error:', updateErr);
                    
                    // ✅ ส่ง response กลับแค่ครั้งเดียวที่นี่ หลังจากงานทุกอย่างเสร็จสิ้น
                    // การใช้ return จะช่วยหยุดฟังก์ชันไม่ให้ไปรัน res.json อื่นๆ ที่อาจหลงเหลืออยู่
                    return res.json({ 
                        success: true, 
                        message: `ส่งคำเชิญสำเร็จ ${result.affectedRows} รายการ` 
                    });
                });
            });
        });
    });
});

// สร้างทีมใหม่
app.post('/api/team/create-v2', (req, res) => {
    // เปลี่ยนจาก memberIds เป็น emails ตามที่หน้าบ้านส่งมา
    const { teamName, emails } = req.body; 
    const leaderId = req.session.userId;

    if (!leaderId) return res.json({ success: false, message: 'Session expired' });
    if (!teamName) return res.json({ success: false, message: 'กรุณาระบุชื่อทีม' });

    // 1. สร้างทีมหลัก
    const sqlTeam = "INSERT INTO team (TeamName, LeaderID) VALUES (?, ?)";
    db.query(sqlTeam, [teamName, leaderId], (err, result) => {
        if (err) return res.json({ success: false, message: 'ไม่สามารถสร้างทีมได้' });

        const newTeamId = result.insertId;
        
        // เตรียมข้อมูลเริ่มต้น (ใส่ Leader เข้าไปในทีมก่อนเป็นคนแรก)
        let membersData = [[newTeamId, leaderId, 'Active']];

        // 2. ถ้ามีการเชิญสมาชิก (ส่ง emails มาเป็น Array)
        if (emails && Array.isArray(emails) && emails.length > 0) {
            
            // หา UserID จาก Email ที่ส่งมา
            const sqlFindUsers = "SELECT UserID FROM user WHERE Email IN (?)";
            db.query(sqlFindUsers, [emails], (err, users) => {
                if (!err && users.length > 0) {
                    // นำ UserID ที่เจอมาจัดรูปแบบสำหรับ Bulk Insert
                    users.forEach(user => {
                        // ป้องกันกรณี UserID ซ้ำกับ Leader
                        if (user.UserID != leaderId) {
                            membersData.push([newTeamId, user.UserID, 'Pending']);
                        }
                    });
                }

                // 3. บันทึกสมาชิกลงตาราง (ย้ายมาไว้ข้างใน Callback ของการหา User)
                const sqlMembers = "INSERT INTO team_member (TeamID, UserID, Status) VALUES ?";
                db.query(sqlMembers, [membersData], (err) => {
                    if (err) return res.json({ success: false, message: 'สร้างทีมสำเร็จแต่เชิญสมาชิกไม่สำเร็จ' });
                    res.json({ success: true });
                });
            });

        } else {
            // กรณีสร้างทีมโดยไม่มีสมาชิกอื่น (มีแค่ Leader)
            const sqlMembers = "INSERT INTO team_member (TeamID, UserID, Status) VALUES ?";
            db.query(sqlMembers, [membersData], (err) => {
                if (err) return res.json({ success: false });
                res.json({ success: true });
            });
        }
    });
});

// ลบสมาชิก หรือ ยกเลิกคำเชิญ (ใช้คำสั่งเดียวกัน)
app.post('/api/team/remove-member', (req, res) => {
    const { teamId, userId } = req.body;
    
    // 1. ลบสมาชิกออกจากตาราง team_member
    const sqlDelete = "DELETE FROM team_member WHERE TeamID = ? AND UserID = ?";
    
    db.query(sqlDelete, [teamId, userId], (err) => {
        if (err) {
            console.error(err);
            return res.json({ success: false, message: 'ไม่สามารถลบสมาชิกได้' });
        }

        // 2. เมื่อลบสำเร็จ ให้สั่งอัปเดตเวลาที่ตารางทีมหลัก (เพื่อให้วันที่หน้า Card ในหน้าหลักเปลี่ยน)
        const sqlUpdateTeam = "UPDATE team SET UpdatedAt = NOW() WHERE TeamID = ?";
        
        db.query(sqlUpdateTeam, [teamId], (errUpdate) => {
            if (errUpdate) {
                console.error('Update Time Error:', errUpdate);
                // แม้อัปเดตเวลาพลาด แต่ถ้าลบคนสำเร็จแล้ว ก็ส่ง true กลับไปเพื่อให้หน้าบ้านทำงานต่อได้
                return res.json({ success: true });
            }
            
            // ✅ ส่ง response กลับครั้งเดียวเมื่อทุกอย่างเรียบร้อย
            return res.json({ success: true });
        });
    });
});

// ยุบทีม (ลบทีม)
app.delete('/api/team/dissolve/:id', (req, res) => {
    const teamId = req.params.id;
    // ลบใน team_member ก่อน (ถ้าไม่ได้ตั้ง Cascade)
    db.query("DELETE FROM team_member WHERE TeamID = ?", [teamId], (err) => {
        db.query("DELETE FROM team WHERE TeamID = ?", [teamId], (err) => {
            if (err) return res.json({ success: false });
            res.json({ success: true });
        });
    });
});

// เปลี่่ยน Leader ของทีม (เฉพาะคนที่เป็น Leader ตัวจริงเท่านั้นที่สั่งได้)
app.post('/api/team/change-leader', async (req, res) => {
    const { teamId, newLeaderId } = req.body;
    const currentLeaderId = req.session.userId;

    try {
        // 1. ตรวจสอบว่าคนสั่งเปลี่ยนคือ Leader ตัวจริงหรือไม่
        const [team] = await db.promise().query("SELECT LeaderID FROM team WHERE TeamID = ?", [teamId]);
        if (team.length === 0 || team[0].LeaderID != currentLeaderId) {
            return res.json({ success: false, message: 'คุณไม่มีสิทธิ์เปลี่ยนหัวหน้าทีม' });
        }

        // 2. อัปเดตตาราง team (ลบ UpdatedAt ออกเพื่อป้องกัน Error: Unknown column)
        const sql = "UPDATE team SET LeaderID = ? WHERE TeamID = ?";
        await db.promise().query(sql, [newLeaderId, teamId]);

        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.json({ success: false, message: 'เกิดข้อผิดพลาดในระบบ' });
    }
});

// ดึงคำเชิญที่ส่งมาหาเรา
app.get('/api/my-invitations', (req, res) => {
    const userId = req.session.userId;
    const sql = `
        SELECT t.TeamID, t.TeamName, u.Name as LeaderName 
        FROM team_member tm
        JOIN team t ON tm.TeamID = t.TeamID
        JOIN user u ON t.LeaderID = u.UserID
        WHERE tm.UserID = ? AND tm.Status = 'Pending'
    `;
    db.query(sql, [userId], (err, results) => {
        if (err) return res.json({ success: false });
        res.json({ success: true, invitations: results });
    });
});

// ตอบรับหรือปฏิเสธคำเชิญ
app.post('/api/team/respond-invite', (req, res) => {
    const { teamId, status } = req.body;
    const userId = req.session.userId;

    if (status === 'Active') {
        db.query("UPDATE team_member SET Status = 'Active' WHERE TeamID = ? AND UserID = ?", [teamId, userId], (err) => {
            if (err) return res.json({ success: false });
            res.json({ success: true });
        });
    } else {
        db.query("DELETE FROM team_member WHERE TeamID = ? AND UserID = ?", [teamId, userId], (err) => {
            if (err) return res.json({ success: false });
            res.json({ success: true });
        });
    }
});

// --- 5. การเริ่มต้น Server ---
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`==========================================`);
    console.log(`PTMS Server is running at: http://localhost:${PORT}/login`);
    console.log(`==========================================`);
});