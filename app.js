(function(){
  const apiKeyInput = document.getElementById('apiKey');
  const convInput = document.getElementById('conversationId');
  const saveBtn = document.getElementById('saveSettings');
  const saveStatus = document.getElementById('saveStatus');
  const messagesEl = document.getElementById('messages');
  const form = document.getElementById('messageForm');
  const input = document.getElementById('messageInput');
  const resultJson = document.getElementById('resultJson');

  // Load saved
  apiKeyInput.value = localStorage.getItem('hp_apiKey') || '';
  convInput.value = localStorage.getItem('hp_conversationId') || 'conv-web-1';

  saveBtn.addEventListener('click', () => {
    localStorage.setItem('hp_apiKey', apiKeyInput.value.trim());
    localStorage.setItem('hp_conversationId', convInput.value.trim());
    saveStatus.textContent = 'Saved';
    setTimeout(()=> saveStatus.textContent = '', 1200);
  });

  function appendMessage(role, text){
    const wrap = document.createElement('div');
    wrap.className = `message ${role}`;
    const roleEl = document.createElement('span');
    roleEl.className = 'role';
    roleEl.textContent = role === 'user' ? 'You' : 'Agent';
    const contentEl = document.createElement('span');
    contentEl.className = 'content';
    contentEl.textContent = text;
    wrap.appendChild(roleEl);
    wrap.appendChild(contentEl);
    messagesEl.appendChild(wrap);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  async function sendMessage(text){
    const apiKey = apiKeyInput.value.trim();
    const conversation_id = convInput.value.trim() || 'conv-web-1';

    if(!apiKey){
      alert('Please enter API Key');
      return;
    }

    const payload = {
      message: text,
      conversation_id,
      metadata: { source: 'web-ui' }
    };

    try{
      const res = await fetch('/api/v1/webhook/message', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Api-Key': apiKey
        },
        body: JSON.stringify(payload)
      });
      const json = await res.json();
      resultJson.textContent = JSON.stringify(json, null, 2);
      if(json?.data?.response){
        appendMessage('assistant', json.data.response);
      }
    }catch(err){
      resultJson.textContent = 'Error: ' + (err?.message || String(err));
    }
  }

  form.addEventListener('submit', (e)=>{
    e.preventDefault();
    const text = input.value.trim();
    if(!text) return;
    appendMessage('user', text);
    input.value = '';
    sendMessage(text);
  });
})();
