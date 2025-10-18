// admin.htmlで定義されている dbRef を利用します
const form = document.getElementById('edit-form');
const resultDiv = document.getElementById('result');

/**
 * フォームの値を Firebase に保存する
 */
form.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const formData = new FormData(form);
    
    // リアルタイムステータス項目はAPI駆動のため含めない
    const updates = {
        "announcement": formData.get('announcement'),
        "message": formData.get('message'),
        "trainStatus": formData.get('trainStatus')
    };

    try {
        await dbRef.update(updates); 
        
        resultDiv.textContent = "✅ 更新が完了しました！サイネージに即座に反映されています。";
        resultDiv.style.backgroundColor = '#d4edda';
        resultDiv.style.color = '#155724';
        resultDiv.style.display = 'block';

        setTimeout(() => {
            resultDiv.style.display = 'none';
        }, 5000);

    } catch (error) {
        console.error("Firebase書き込みエラー:", error);
        resultDiv.textContent = "❌ 更新エラーが発生しました: " + error.message;
        resultDiv.style.backgroundColor = '#f8d7da';
        resultDiv.style.color = '#721c24';
        resultDiv.style.display = 'block';
    }
});

/**
 * 起動時に現在のデータをフォームにロードする
 */
async function loadCurrentData() {
    try {
        const snapshot = await dbRef.once('value');
        const data = snapshot.val();
        
        if (data) {
            document.getElementById('announcement').value = data.announcement || '';
            document.getElementById('message').value = data.message || '';
            document.getElementById('trainStatus').value = data.trainStatus || '';
        }

    } catch (error) {
        console.error("Firebaseデータロードエラー:", error);
    }
}

document.addEventListener('DOMContentLoaded', loadCurrentData);