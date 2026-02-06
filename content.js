function initTimeline() {
    if (document.getElementById('ai-resume-box')) return;
    const box = document.createElement('div');
    box.id = 'ai-resume-box';
    box.className = 'collapsed'; 
    box.innerHTML = `
        <div id="resume-container"><div id="resume-content"></div></div>
    `;
    document.body.appendChild(box);

    box.onmouseenter = () => box.classList.replace('collapsed', 'expanded');
    box.onmouseleave = () => box.classList.replace('expanded', 'collapsed');
}

function updateTimeline() {
    const container = document.getElementById('resume-content');
    if (!container) return;

    // 优化选择器：增加对 Gemini 和 ChatGPT 的兼容性
    let selectors = window.location.host.includes('chatgpt.com') 
                    ? 'div[data-message-author-role="user"]' 
                    : 'div[data-test-id="user-query"], .query-content, .user-query';

    const messages = document.querySelectorAll(selectors);
    
    // 如果消息数量没变，不重复渲染，避免点击失效
    if (container.getAttribute('data-count') == messages.length) return;
    container.setAttribute('data-count', messages.length);

    container.innerHTML = "";
    messages.forEach((msg, index) => {
        const item = document.createElement('div');
        item.className = 'ds-node';
        const text = msg.innerText.replace(/\s+/g, ' ').trim();
        
        item.innerHTML = `
            <div class="ds-text-wrap">
                <div class="ds-text">${text || "Content..."}</div>
            </div>
            <div class="ds-dot-anchor">
                <div class="ds-dot">${(index + 1).toString().padStart(2, '0')}</div>
            </div>
            <div class="ds-line"></div>
        `;
        
        // 工具提示逻辑
        const tooltip = document.createElement('div');
        tooltip.className = 'ds-tooltip';
        tooltip.innerText = text;
        document.body.appendChild(tooltip);

        item.onmouseenter = () => {
            const box = document.getElementById('ai-resume-box');
            if (box.classList.contains('expanded')) {
                const rect = item.getBoundingClientRect();
                tooltip.style.top = `${rect.top + rect.height / 2}px`;
                tooltip.style.right = `185px`; 
                tooltip.style.display = 'block';
                setTimeout(() => tooltip.style.opacity = '1', 10);
            }
        };
        
        item.onmouseleave = () => {
            tooltip.style.opacity = '0';
            setTimeout(() => {
                if (tooltip.parentNode) tooltip.parentNode.removeChild(tooltip);
            }, 150);
        };

        // 核心修复：点击跳转逻辑
        item.onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            // 使用 block: "start" 并配合一点偏移，通常在长页面中更可靠
            msg.scrollIntoView({ behavior: 'smooth', block: 'center' });
            
            // 针对某些特殊情况的闪烁高亮（可选）
            msg.style.backgroundColor = 'rgba(77, 107, 254, 0.1)';
            setTimeout(() => msg.style.backgroundColor = '', 1000);
        };

        container.appendChild(item);
    });
}

initTimeline();
// 缩短检查间隔，提升响应速度
setInterval(updateTimeline, 1000);