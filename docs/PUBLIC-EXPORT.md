# Standalone corporate website verification

This private, static-export candidate is derived from the accepted seven-route preview. The source is public-site-only. The frozen monorepo preview and adapter remain the recovery baseline. The standalone package lock is pending exact offline resolver admission. All package installation, build, browser, hosting and publication stages require their existing separate authorization.

The routes are `/`, `/jayeone-os/`, `/research/`, `/ai-engineering/`, `/about/`, `/legal/privacy/` and `/legal/terms/`. The legal pages remain draft stubs. The trailing-slash export, framework 404, local icon, robots disallow and noindex metadata must be retained. The accepted console archive stays in monorepo custody.

## Future commands after the applicable approvals

Use the exact verified Node 24.22.3 and bundled npm 11.19.1. Prepare a clean private tree and cache, empty user/global npm configs, no borrowed dependencies, no provider credentials or inherited proxies, no external egress, and separately verified process, memory, disk and teardown boundaries. Set `NEXT_TELEMETRY_DISABLED=1` and `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1`. Use an independently reviewed standalone lock and separate script-disabled frozen install approval before the commands below. Run from the standalone root.

```sh
"$VERIFIED_NODE" "$VERIFIED_NPM_CLI" ci --offline --cache "$PRIVATE_CACHE" --legacy-peer-deps --include=dev --include=optional --ignore-scripts --no-audit --no-fund
"$VERIFIED_NODE" scripts/verify-public-export.mjs --source
"$VERIFIED_NODE" node_modules/eslint/bin/eslint.js --no-eslintrc --config .eslintrc.json --ext .ts,.tsx,.mjs src scripts next.config.ts postcss.config.mjs
"$VERIFIED_NODE" node_modules/next/dist/bin/next build
"$VERIFIED_NODE" node_modules/typescript/bin/tsc --noEmit -p tsconfig.json
"$VERIFIED_NODE" scripts/verify-public-export.mjs --artifacts
```

Resolve and record actual packages and paths, including native SWC, under the approved platform boundary. Pin and check the source and lock before and after. Build once from empty `.next/` and `out/`. Run the existing D artifact checks on that exact pair. Reuse their private positive copy and deletion red leg. First verify the unchanged copy. Then delete only the copied `out/research/index.html` and require the exact missing export inventory error. The original emitted files must retain their hashes.

Browser verification uses the existing, independently reviewed `smoke-site.mjs` on exact output, with one private loopback namespace and matching Chromium Headless Shell 148.0.7778.96 revision 1223. The existing monorepo phase launcher remains separate. Bind the standalone tree and prerequisites under its own admission before calling the unchanged browser verifier. Use a clean authorized evidence directory and no remote upload.

```sh
"$VERIFIED_NODE" --input-type=module -e 'const [module, ...args] = process.argv.slice(1); await (await import(module)).runBrowserChecks(...args);' "$VERIFIED_SMOKE_MODULE_ABSOLUTE_PATH" "$STANDALONE_ROOT" "$PRIVATE_EVIDENCE_DIRECTORY" "$VERIFIED_CHROMIUM_EXECUTABLE"
```

Require out-only loopback, GET/HEAD and true 404/405, actual RSC and same-document Link/Back, keyboard and responsive navigation, pinned axe on seven routes at both viewports, no unintended requests or cookies, and two PNG hashes. Artifact and runtime verification remain separate approvals. Canonical scanners, SEO release policy, final legal text, private preview access and any hosting or DNS change remain held. [Accepted verifier scope](https://github.com/TriAiiag/vertical-apps/issues/182#issuecomment-7255655309) · [Existing browser module](https://github.com/TriAiiag/vertical-apps/issues/182#issuecomment-7278797162)
