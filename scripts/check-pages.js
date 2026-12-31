#!/usr/bin/env node
'use strict';

// Hit every Travelverse page and print a pass/fail report.
// Usage: node scripts/check-pages.js [baseUrl]
// Default baseUrl: http://127.0.0.1:3002

const http = require('http');
const https = require('https');
const { URL } = require('url');

const BASE = (process.argv[2] || 'http://127.0.0.1:3002').replace(/\/$/, '');

const PAGES = [
    '/',
    '/signup',
    '/login',
    '/andhra',
    '/karnataka',
    '/kerala',
    '/tamilnadu',
    '/telangana',
    '/araku',
    '/bhadrachalam',
    '/birlamandir',
    '/charminar',
    '/cochin',
    '/coimbatore',
    '/gokarna',
    '/golconda',
    '/hampi',
    '/kabini',
    '/kanyakumari',
    '/kodaikanal',
    '/kollam',
    '/madurai',
    '/chikmagalur',
    '/munnar',
    '/mysore',
    '/nandihills',
    '/ooty',
    '/papikondhalu',
    '/pondicherry',
    '/rajahmundry',
    '/tirupati',
    '/trissur',
    '/trivandrum',
    '/vanjangi',
    '/vijayawada',
    '/vizag',
    '/warangal',
    '/wayanad'
];

const DESTINATIONS = new Set(PAGES.slice(8));

function fetchUrl(url, redirectsLeft) {
    return new Promise((resolve, reject) => {
        const parsed = new URL(url);
        const lib = parsed.protocol === 'https:' ? https : http;
        const req = lib.get(parsed, { timeout: 20000 }, (res) => {
            const chunks = [];
            res.on('data', (chunk) => chunks.push(chunk));
            res.on('end', () => {
                const body = Buffer.concat(chunks).toString('utf8');
                const status = res.statusCode;
                const location = res.headers.location;
                if (status >= 300 && status < 400 && location && redirectsLeft > 0) {
                    const next = new URL(location, parsed).toString();
                    fetchUrl(next, redirectsLeft - 1).then((followed) => {
                        resolve({
                            status,
                            location,
                            body,
                            headers: res.headers,
                            finalStatus: followed.finalStatus,
                            finalBody: followed.finalBody,
                            finalUrl: followed.finalUrl
                        });
                    }, reject);
                    return;
                }
                resolve({
                    status,
                    location,
                    body,
                    headers: res.headers,
                    finalStatus: status,
                    finalBody: body,
                    finalUrl: url
                });
            });
        });
        req.on('timeout', () => {
            req.destroy(new Error('timeout'));
        });
        req.on('error', reject);
    });
}

function weatherNote(body) {
    if (body.includes('Weather unavailable')) return 'weather=unavailable';
    if (/\d+(\.\d+)?°C/.test(body) || /--°C/.test(body)) return 'weather=rendered';
    return 'weather=MISSING';
}

async function main() {
    if (PAGES.length !== 38) {
        console.error('expected 38 pages, got', PAGES.length);
        process.exit(1);
    }

    let failed = 0;
    console.log('base', BASE);
    console.log('pages', PAGES.length);

    for (const path of PAGES) {
        const url = BASE + path;
        try {
            const result = await fetchUrl(url, 5);
            const notes = [];
            if (path === '/') {
                notes.push('redirect=' + result.status + (result.location ? '->' + result.location : ''));
            }
            const html = result.finalBody || '';
            if (path !== '/' && result.status !== 200) {
                notes.push('FAIL status');
                failed += 1;
            } else if (result.finalStatus !== 200) {
                notes.push('FAIL final status ' + result.finalStatus);
                failed += 1;
            }
            if (!html.includes('/responsive.css')) {
                notes.push('FAIL missing responsive.css link');
                failed += 1;
            } else {
                notes.push('css=yes');
            }
            if (DESTINATIONS.has(path)) {
                const weather = weatherNote(html);
                notes.push(weather);
                if (weather === 'weather=MISSING') failed += 1;
            }
            const shown = path === '/' ? result.status : result.finalStatus;
            console.log(shown, path, notes.join(' '));
        } catch (error) {
            failed += 1;
            console.log('FAIL', path, error.message);
        }
    }

    try {
        const css = await fetchUrl(BASE + '/responsive.css', 0);
        const type = String(css.headers['content-type'] || '');
        const ok = css.status === 200 && type.includes('text/css') && css.body.length > 0;
        console.log(css.status, '/responsive.css', type, 'bytes=' + css.body.length, ok ? 'ok' : 'FAIL');
        if (!ok) failed += 1;
    } catch (error) {
        failed += 1;
        console.log('FAIL /responsive.css', error.message);
    }

    if (failed) {
        console.log('FAILED', failed);
        process.exit(1);
    }
    console.log('OK 38/38 pages, responsive.css loaded');
}

main();
