
  const JUDGE0_URL = 'https://judge0-ce.p.rapidapi.com/submissions';
  const JUDGE0_HEADERS = {
    'Content-Type': 'application/json',
    'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com',
    'X-RapidAPI-Key': 'c4ffad23b2mshe0a1a1596317d9fp1c00ebjsnbbc259268aa5'
  };

  let editor, isDark = true;

  require.config({ paths: { vs: 'https://cdn.jsdelivr.net/npm/monaco-editor@0.38.0/min/vs' } });

  require(['vs/editor/editor.main'], () => {
    monaco.editor.defineTheme('custom-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [{ token: 'invalid', foreground: 'ff0000', fontStyle: 'underline' }],
      colors: { 'editor.background': '#1e1e2f' }
    });

    editor = monaco.editor.create(document.getElementById('codeEditor'), {
      value: 'print("Hello from Python!")',
      language: 'python',
      theme: 'custom-dark',
      automaticLayout: true
    });
  });

  // Theme Toggle
  document.getElementById('themeToggle').addEventListener('click', () => {
    isDark = !isDark;
    monaco.editor.setTheme(isDark ? 'custom-dark' : 'vs-light');
  });

  // Run Code using Judge0 API
  async function runCode() {
    const source = editor.getValue();
    document.getElementById('outputText').textContent = '⏳ Running...';

    const submission = await fetch(`${JUDGE0_URL}?base64_encoded=false&wait=false`, {
      method: 'POST',
      headers: JUDGE0_HEADERS,
      body: JSON.stringify({
        source_code: source,
        language_id: 71, // Python 3
        stdin: ''
      })
    });

    const { token } = await submission.json();
    pollResult(token);
  }

  // Poll until Judge0 completes execution
  async function pollResult(token) {
    const resultURL = `${JUDGE0_URL}/${token}?base64_encoded=false`;

    const interval = setInterval(async () => {
      const result = await fetch(resultURL, { headers: JUDGE0_HEADERS });
      const data = await result.json();

      if (data.status.id >= 3) { // status >= 3 means complete
        clearInterval(interval);
        let output = '';
        if (data.stdout) {
          output += `📤 Output:\n${data.stdout}`;
        } else if (data.stderr) {
          output += `❌ Error:\n${data.stderr}`;
        } else if (data.compile_output) {
          output += `🔧 Compile Error:\n${data.compile_output}`;
        } else {
          output = '⚠ No output received.';
        }
        document.getElementById('outputText').textContent = output;
      }
    }, 1000);
  }

  document.getElementById('runCode').addEventListener('click', runCode);

