/**
 * 1. ฟังก์ชันค้นหาทีม (Real-time Filter)
 */
function filterTeams() {
    const input = document.getElementById('teamSearchInput').value.toLowerCase();
    const cards = document.querySelectorAll('.team-card');

    cards.forEach(card => {
        const teamName = card.querySelector('h3').innerText.toLowerCase();
        card.style.display = teamName.includes(input) ? 'block' : 'none';
    });
}

/**
 * 2. โหลดรายละเอียดสมาชิกในทีม (AJAX)
 */
async function loadTeamDetails(teamId, teamName) {
    document.getElementById('modalTeamName').innerText = teamName;
    const listBody = document.getElementById('memberListBody');
    listBody.innerHTML = '<tr><td colspan="4" style="text-align:center;">กำลังดึงข้อมูล...</td></tr>';
    
    openModal('teamDetailModal');

    try {
        const response = await fetch(`/api/team/${teamId}/members`);
        const data = await response.json();

        if (data.success) {
            listBody.innerHTML = '';
            data.members.forEach(member => {
                listBody.innerHTML += `
                    <tr>
                        <td><strong>${member.Name}</strong></td>
                        <td>${member.Email}</td>
                        <td>${member.JoinedAt}</td>
                        <td style="text-align:center;">
                            <button class="btn-delete-member" onclick="removeMember('${teamId}', '${member.UserID}', '${member.Name}')">
                                <i class="fas fa-user-minus"></i>
                            </button>
                        </td>
                    </tr>
                `;
            });

            // ตั้งค่าปุ่มยุบทีมให้จำ TeamID
            document.getElementById('btnDissolveTeam').onclick = () => dissolveTeam(teamId, teamName);
        }
    } catch (err) {
        listBody.innerHTML = '<tr><td colspan="4" class="text-danger">ไม่สามารถโหลดข้อมูลได้</td></tr>';
    }
}

/**
 * 3. ฟังก์ชันยุบทีม (ยืนยัน 2 ชั้น)
 */
function dissolveTeam(id, name) {
    const confirm1 = confirm(`คุณต้องการยุบทีม "${name}" ใช่หรือไม่?`);
    if (confirm1) {
        const confirm2 = confirm(`ยืนยันครั้งสุดท้าย! ข้อมูลทีมและสมาชิกทั้งหมดจะหายไป คุณแน่ใจนะ?`);
        if (confirm2) {
            console.log("กำลังส่งคำสั่งลบทีม ID:", id);
            // fetch(`/api/team/delete/${id}`, { method: 'DELETE' })...
        }
    }
}

/**
 * 4. ค้นหาสมาชิกด้วย Email
 */
async function searchUser() {
    const email = document.getElementById('searchEmail').value;
    const resultDiv = document.getElementById('userSearchResult');
    
    if(!email) return alert("กรุณากรอกอีเมล");

    resultDiv.innerHTML = "กำลังค้นหา...";

    try {
        const res = await fetch(`/api/user/search?email=${email}`);
        const result = await res.json();

        if (result.found) {
            resultDiv.innerHTML = `
                <div class="found-user-card">
                    <span>${result.user.Name} (${result.user.Email})</span>
                    <button onclick="selectUser('${result.user.UserID}')">เลือก</button>
                </div>
            `;
        } else {
            resultDiv.innerHTML = "ไม่พบผู้ใช้นี้ในระบบ";
        }
    } catch (err) {
        resultDiv.innerHTML = "เกิดข้อผิดพลาดในการค้นหา";
    }
}

// ฟังก์ชันพื้นฐานเปิด-ปิด Modal
function openModal(id) { document.getElementById(id).style.display = 'flex'; }
function closeModal(id) { document.getElementById(id).style.display = 'none'; }