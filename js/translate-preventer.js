document.addEventListener("DOMContentLoaded", () => {
    const container = document.body; 

    // 1. 拒否したい固有名詞のリスト
    const words = [
        "<!DOCTYPE html>",
				"HTML",
        "Hyper Text Markup Language",
        "markup language",
        "web",
        "Search on Google",
        "Google",
        "Windows 10",
        "Windows 11",
        "Windows",
        "Mac",
        "Ubuntu",
        "Linux Mint",
        "Linux",
        "index.html",
        "https://example.com"
    ];

    // 2. 固有名詞の配列から正規表現のパターンを自動生成
    const escapedWords = words.map(w => w.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')).join('|');

    // 3. 正規表現の修正：空白文字（\s+）や大文字小文字を完全にカバー
    // &lt; の後に文字や空白、! や / が任意に入り、&gt; で閉じるパターン
    const regex = new RegExp(`(&lt;[^&]*?&gt;|${escapedWords})`, 'gi');

    const walk = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, null, false);
    let node;
    const nodesToReplace = [];

    while (node = walk.nextNode()) {
        if (node.parentElement.closest('[translate="no"], .notranslate, script, style, textarea, noscript')) {
            continue;
        }
        if (node.nodeValue && node.nodeValue.match(regex)) {
            nodesToReplace.push(node);
        }
    }

    nodesToReplace.forEach(node => {
        const parent = node.parentNode;
        if (!parent) return;

        const fragment = document.createDocumentFragment();
        const parts = node.nodeValue.split(regex);

        parts.forEach(part => {
            if (part.match(regex)) {
                const span = document.createElement('span');
                span.setAttribute('translate', 'no');
                span.classList.add('notranslate');
                
                // 強力な順序固定プロパティのセット
                span.setAttribute('dir', 'ltr'); 
                span.style.unicodeBidi = 'isolate'; // より強固な分離モードに変更

                // アラビア語環境でスペースが文字をひっくり返すのを防ぐため、
                // 半角スペースを「改行しない半角スペース（&nbsp; の実体）」に変換
                span.textContent = part.replace(/ /g, '\u00A0');
                
                fragment.appendChild(span);
            } else if (part) {
                fragment.appendChild(document.createTextNode(part));
            }
        });

        parent.replaceChild(fragment, node);
    });
});
