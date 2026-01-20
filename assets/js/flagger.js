const vtKey = "PlaceYourVirusTotalAPIKeyHere";
const vtLookupUrl = "https://www.virustotal.com/vtapi/v2/domain/report";
(function () {
    const formEl = document.querySelector('#scanForm');
    const urlInput = document.querySelector('#urlInput');
    const scanBtn = document.querySelector('#scanBtn');
    const statusMsg = document.querySelector('#statusMsg');
    const resultsPane = document.querySelector('#resultsPane');
    const tbl = document.querySelector('#resultsTable tbody');
    if (!formEl || !urlInput || !scanBtn || !statusMsg || !resultsPane || !tbl) {
        return;
    }
    function setMsg(msg, isErr) {
        statusMsg.textContent = msg;
        statusMsg.className = isErr ? 'small text-danger fw-semibold' : 'small text-muted';
    }
    function toggleBtn(isLoad) {
        scanBtn.disabled = isLoad;
        urlInput.disabled = isLoad;
        scanBtn.textContent = isLoad ? 'Checking...' : 'Check';
    }
    function extractHost(val) {
        try {
            const url = new URL(val.includes('://') ? val : `http://${val}`);
            return url.hostname.replace(/^www\./i, '').toLowerCase();
        } catch (err) {
            return null;
        }
    }
    formEl.addEventListener('submit', async function (e) {
        e.preventDefault();
        tbl.innerHTML = '';
        resultsPane.hidden = true;
        const domain = extractHost(urlInput.value);
        if (!domain) {
            setMsg('Enter a valid domain', true);
            return;
        }
        toggleBtn(true);
        setMsg(`Scanning ${domain}...`, false);
        try {
            const req = await fetch(`${vtLookupUrl}?apikey=${vtKey}&domain=${domain}`);
            if (!req.ok) {
                throw new Error('Request failed');
            }
            const vtResponse = await req.json();
            if (vtResponse.response_code !== 1) {
                throw new Error(vtResponse.verbose_msg || 'No results found');
            }
            const arrURLs = (vtResponse.detected_urls || []).filter(function (item) {
                return extractHost(item.url) === domain;
            });
            if (!arrURLs.length) {
                throw new Error(`No flagged URLs found for ${domain}`);
            }
            arrURLs.forEach(function (item) {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${item.scan_date || ''}</td>
                    <td><a href="${item.url}" target="_blank" rel="noopener noreferrer">${item.url}</a></td>
                    <td class="text-end">
                        <button type="button" class="btn btn-outline-dark btn-sm copyBtn" data-url="${item.url}">
                            Copy
                        </button>
                    </td>
                `;
                tbl.appendChild(tr);
            });
            resultsPane.hidden = false;
            setMsg(`Found ${arrURLs.length} flagged URL${arrURLs.length === 1 ? '' : 's'}`, false);
        } catch (err) {
            setMsg(err.message, true);
        } finally {
            toggleBtn(false);
        }
    });
    tbl.addEventListener('click', async function (e) {
        const btnCopy = e.target.closest('.copyBtn');
        if (!btnCopy || !navigator.clipboard) {
            return;
        }
        try {
            await navigator.clipboard.writeText(btnCopy.dataset.url);
            btnCopy.textContent = 'Copied';
            btnCopy.disabled = true;
            setTimeout(function () {
                btnCopy.textContent = 'Copy';
                btnCopy.disabled = false;
            }, 1200);
        } catch (err) {
            btnCopy.textContent = 'Failed';
        }
    });
})();