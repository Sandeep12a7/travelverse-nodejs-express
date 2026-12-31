#!/usr/bin/env node
'use strict';

// Hit Travelverse's 38 page routes plus /responsive.css.
// Usage:
//   node scripts/check-pages.js
//   node scripts/check-pages.js http://127.0.0.1:3002
//   node scripts/check-pages.js https://travelverse-five.vercel.app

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
    '/rajahmundry',
    '/tirupati',
    '/vanjangi',
    '/vijayawada',
    '/vizag',
    '/chikmagalur',
    '/gokarna',
    '/hampi',
    '/kabini',
    '/mysore',
    '/nandihills',
    '/cochin',
    '/kollam',
    '/munnar',
    '/trissur',
    '/trivandrum',
    '/wayanad',
    '/coimbatore',
    '/kanyakumari',
    '/kodaikanal',
    '/madurai',
    '/ooty',
    '/pondicherry',
    '/bhadrachalam',
    '/birlamandir',
    '/charminar',
    '/golconda',
    '/papikondhalu',
    '/warangal'
];

const DESTINATIONS = PAGES.slice(8);

async function fetchManual(path) {
    const response = await fetch(BASE + path, { redirect: 'manual' });
    const body = await response.text();
    return { status: response.status, location: response.headers.get('location') || '', body, type: response.headers.get('content-type') || '' };
}

function fail(message) {
    console.error('FAIL  ' + message);
    process.exitCode = 1;
}

(async () => {
    console.log('Checking ' + PAGES.length + ' pages at ' + BASE);
    let failed = 0;
    const markFail = (message) => {
        failed += 1;
        fail(message);
    };

    for (const path of PAGES) {
        try {
            const result = await fetchManual(path);
            if (path === '/') {
                const redirected = result.status === 302 && /\/login\/?$/.test(result.location);
                console.log((redirected ? 'OK    ' : 'FAIL  ') + result.status + '  ' + path + (result.location ? ' -> ' + result.location : ''));
                if (!redirected) markFail(path + ' expected 302 to /login, got ' + result.status + ' ' + result.location);
                continue;
            }
            const ok = result.status === 200;
            const css = result.body.includes('/responsive.css');
            console.log((ok && css ? 'OK    ' : 'FAIL  ') + result.status + '  ' + path + (css ? '' : '  (missing /responsive.css link)'));
            if (!ok) markFail(path + ' expected 200, got ' + result.status);
            if (!css) markFail(path + ' HTML does not link /responsive.css');
        } catch (error) {
            console.log('FAIL  ERR  ' + path + '  ' + error.message);
            markFail(path + ' ' + error.message);
        }
    }

    try {
        const css = await fetchManual('/responsive.css');
        const ok = css.status === 200 && /text\/css/i.test(css.type) && css.body.length > 0;
        console.log((ok ? 'OK    ' : 'FAIL  ') + css.status + '  /responsive.css  ' + css.type);
        if (!ok) markFail('/responsive.css expected 200 text/css');
    } catch (error) {
        markFail('/responsive.css ' + error.message);
    }

    let weatherOk = 0;
    let weatherFallback = 0;
    for (const path of DESTINATIONS) {
        try {
            const result = await fetchManual(path);
            const unavailable = result.body.includes('Weather unavailable');
            const reading = /\d+(\.\d+)?°C/.test(result.body);
            if (unavailable) weatherFallback += 1;
            else if (reading) weatherOk += 1;
            else markFail(path + ' weather block missing a reading and the unavailable fallback');
        } catch (error) {
            markFail(path + ' weather check ' + error.message);
        }
    }
    console.log('Weather: ' + weatherOk + ' readings, ' + weatherFallback + ' unavailable fallbacks, ' + DESTINATIONS.length + ' destination pages');

    if (failed) {
        console.error(failed + ' check(s) failed');
        process.exit(1);
    }
    console.log('All checks passed');
})();
