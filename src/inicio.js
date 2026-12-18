/* roda antes de tudo (fica em arquivo para a página não precisar aceitar código solto) */
window.EA = { base: '' };
/* modo da tela antes de pintar (sem piscar claro) */
try { var t = localStorage.getItem('ea-tela'); if (t === 'escuro' || (!t && matchMedia('(prefers-color-scheme: dark)').matches)) document.documentElement.classList.add('escuro') } catch (e) { }
