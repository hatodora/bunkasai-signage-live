// index.htmlで定義されている dbRef と STATUS_API_URL を利用します

const STATUS_API_INTERVAL = 10000; // 既存APIの更新間隔: 10秒
const AD_INTERVAL_SECONDS = 3600; 
let adIndex = 0;
let adTimer = null;
let currentAds = [];

// ==========================================================
// 🚨 リアルタイムステータス API 連携
// ==========================================================

async function fetchRealTimeStatusApi() {
    // 既存APIのURL (index.htmlで定義)
    const apiUrl = STATUS_API_URL;

    try {
        const response = await fetch(apiUrl);
        if (!response.ok) throw new Error(`Status API error: ${response.status}`);
        
        const apiData = await response.json(); 
        
        // 🚨 取得したAPIデータ構造に合わせてIDに反映させる 🚨
        document.getElementById('status-emergency').textContent = apiData.emergency_status || "データなし";
        document.getElementById('status-lostandfound').textContent = apiData.lost_and_found_summary || "データなし"; 
        document.getElementById('status-crowd').textContent = apiData.crowd_level || "データなし"; 

    } catch (error) {
        console.error("リアルタイムステータスAPI取得エラー:", error);
        document.getElementById('status-emergency').textContent = "🚨 API接続エラー";
    }
}


// ==========================================================
// 📝 Firebase (手動編集) データ処理
// ==========================================================

function startFirebaseListener() {
    dbRef.on('value', (snapshot) => {
        const data = snapshot.val();
        if (data) {
            // 編集者が更新したコンテンツを反映
            document.getElementById('announcement-text').textContent = data.announcement || 'お知らせはありません。';
            document.getElementById('train-status').textContent = data.trainStatus || 'データ取得中...';
            document.getElementById('main-message').textContent = data.message || 'ようこそ。';
            document.getElementById('qr-image').src = data.qrCodeUrl || '';

            // 広告データの更新 (データに変更があった場合のみローテーションを再開)
            if (JSON.stringify(currentAds) !== JSON.stringify(data.ads)) {
                 currentAds = data.ads;
                 updateAdRotation(currentAds);
            }
        }
    }, (error) => {
        console.error("Firebaseデータ取得エラー:", error);
    });
}

// --- 広告ローテーションロジック ---
function updateAdRotation(ads) {
    if (!ads || ads.length === 0) return;
    if (adTimer) clearInterval(adTimer);
    
    const numAds = ads.length;
    const adDuration = Math.max(5, Math.floor(AD_INTERVAL_SECONDS / numAds)); 
    const adPanel = document.getElementById('ad-panel');
    const adName = document.getElementById('ad-name');
    const adCatchphrase = document.getElementById('ad-catchphrase');

    const showNextAd = () => {
        const currentAd = ads[adIndex % numAds];
        adName.textContent = currentAd.name;
        adCatchphrase.textContent = currentAd.catchphrase;
        adPanel.style.borderColor = currentAd.color || '#000000'; 
        adName.style.color = currentAd.color || '#000000'; 
        adIndex++;
    };

    showNextAd(); 
    adTimer = setInterval(showNextAd, adDuration * 1000); 
}


// ==========================================================
// 🚀 システムの起動
// ==========================================================
document.addEventListener('DOMContentLoaded', () => {
    // 1. Firebaseからの手動コンテンツ監視を開始 (即時反映)
    startFirebaseListener(); 
    
    // 2. 既存APIからのリアルタイムステータスを定期的にポーリング (10秒ごと)
    fetchRealTimeStatusApi();
    setInterval(fetchRealTimeStatusApi, STATUS_API_INTERVAL); 
});