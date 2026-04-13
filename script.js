let editors = {};
let previewWin = null;
let isDark = true;

require.config({ paths: { vs: 'https://cdn.jsdelivr.net/npm/monaco-editor@0.38.0/min/vs' } });

require(['vs/editor/editor.main'], () => {
  monaco.editor.defineTheme('craftDark', {
    base: 'vs-dark', inherit: true,
    rules: [{ token: 'invalid', foreground: 'ff0000', fontStyle: 'underline' }],
    colors: { 'editor.background': '#1e1e2f' }
  });

  editors.html = monaco.editor.create(document.getElementById('htmlEditor'), {
    value: '<!DOCTYPE html>\n<html>\n  <head>\n    <title>Page</title>\n  </head>\n  <body>\n    <h1>Hello!</h1>\n  </body>\n</html>',
    language: 'html',
    theme: 'craftDark',
    automaticLayout: true
  });

  editors.css = monaco.editor.create(document.getElementById('cssEditor'), {
    value: 'body { background-color: #f0f0f0; }',
    language: 'css',
    theme: 'craftDark',
    automaticLayout: true
  });

  editors.js = monaco.editor.create(document.getElementById('jsEditor'), {
    value: 'console.log("Hello from JS!");',
    language: 'javascript',
    theme: 'craftDark',
    automaticLayout: true
  });

  // Auto update preview
  ['html', 'css', 'js'].forEach(lang => {
    editors[lang].onDidChangeModelContent(() => {
      if (previewWin && !previewWin.closed) updatePreview();
    });
  });
});

// Switch tabs
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', e => {
    const lang = e.target.dataset.lang;
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');

    document.querySelectorAll('.editor').forEach(el => el.classList.add('hidden'));
    document.getElementById(`${lang}Editor`).classList.remove('hidden');
  });
});

// Preview
document.getElementById('openPreview').addEventListener('click', () => {
  previewWin = window.open('', '_blank');
  updatePreview();
});

function updatePreview() {
  const html = editors.html.getValue();
  const css = `<style>${editors.css.getValue()}</style>`;
  const js = `<script>${editors.js.getValue()}<\/script>`;
  const full = `${html}\n${css}\n${js}`;
  previewWin.document.open();
  previewWin.document.write(full);
  previewWin.document.close();
}

// Theme toggle
document.getElementById('themeToggle').addEventListener('click', () => {
  isDark = !isDark;
  const theme = isDark ? 'craftDark' : 'vs-light';
  monaco.editor.setTheme(theme);
});
