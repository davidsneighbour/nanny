# Changelog

## [0.8.0](https://github.com/davidsneighbour/nanny/compare/v0.7.0...v0.8.0) (2026-12-11)

### Feat

* **check:** compare package.json with the generate-package output ([#75](https://github.com/davidsneighbour/nanny/issues/75)) ([91d620c](https://github.com/davidsneighbour/nanny/commit/91d620ccb8e38f779f8db305312f000692d1cfab)), closes [#73](https://github.com/davidsneighbour/nanny/issues/73) [#74](https://github.com/davidsneighbour/nanny/issues/74)
* **check:** validate the wireit graph of the generated package.json ([9bf74d1](https://github.com/davidsneighbour/nanny/commit/9bf74d1255e81b45eeab71cd6bc101131e2ecad0)), closes [#76](https://github.com/davidsneighbour/nanny/issues/76)
* **skill:** ship the nanny skill in the npm package ([eb6b883](https://github.com/davidsneighbour/nanny/commit/eb6b883070b51fd7707dc606676a3e545842905b)), references [#72](https://github.com/davidsneighbour/nanny/issues/72)

### Fix

* **deps:** override katex to 0.19.1 for GHSA-238p-pmpm-9mq7 ([0adbf3f](https://github.com/davidsneighbour/nanny/commit/0adbf3fbe6857a599a380da6f22c611e2cb8591c)), closes [#64](https://github.com/davidsneighbour/nanny/issues/64)

### Build

* **deps-dev:** bump @biomejs/biome from 2.6.8 to 2.6.9 ([#71](https://github.com/davidsneighbour/nanny/issues/71)) ([6349338](https://github.com/davidsneighbour/nanny/commit/6349338da04e32fad598111d0d8cfcb236dd16f9))
* **deps:** update dependencies ([71c24fe](https://github.com/davidsneighbour/nanny/commit/71c24fe283e0eb46c66bec5e5fa833fc16a96edf))
* **release:** add npm scripts for major, minor, and patch releases ([#68](https://github.com/davidsneighbour/nanny/issues/68)) ([a7877f5](https://github.com/davidsneighbour/nanny/commit/a7877f5af589acc204648fba9fbd6aea5449412e))

### Chore

* **repo:** keep PROJECT.md and TODO.md as local, untracked files ([4b468d7](https://github.com/davidsneighbour/nanny/commit/4b468d72be9541a81a6501cac086cb63f3654000))

### Docs

* **agents:** commit changes directly to main without pull requests ([ab9f5ef](https://github.com/davidsneighbour/nanny/commit/ab9f5ef461a22f5eab9615dcfcd5acd3ec2ab670))
* **agents:** remove CLAUDE.md and duplicate bootstrap rules ([07ca331](https://github.com/davidsneighbour/nanny/commit/07ca33144100e8bfe4074251be1aab5cd6b479a9))
* **agents:** split agent instructions into scoped files ([78264d7](https://github.com/davidsneighbour/nanny/commit/78264d7c7abbd76a0bd1fc6375648b37e611e50c))
* **skill:** add wireit script guidance to the nanny skill ([b8a7c87](https://github.com/davidsneighbour/nanny/commit/b8a7c8713748317652ff956dce4da99b642302e0)), closes [#77](https://github.com/davidsneighbour/nanny/issues/77)

### Test

* **readme:** add tests for every claim in the README ([#70](https://github.com/davidsneighbour/nanny/issues/70)) ([355508f](https://github.com/davidsneighbour/nanny/commit/355508f7a7cfa759ba10fbf02becb9aef7cbd930)), closes [#69](https://github.com/davidsneighbour/nanny/issues/69)

## [0.7.0](https://github.com/davidsneighbour/nanny/compare/v0.6.0...v0.7.0) (2026-11-24)

### Feat

* **config:** read NANNY_PACKAGES_DIR from a local .env file ([#67](https://github.com/davidsneighbour/nanny/issues/67)) ([3e89682](https://github.com/davidsneighbour/nanny/commit/3e89682cfde70d6ab31044904e4505edfcf1815d)), closes [#66](https://github.com/davidsneighbour/nanny/issues/66)

## [0.6.0](https://github.com/davidsneighbour/nanny/compare/v0.5.0...v0.6.0) (2026-11-24)

### Feat

* **skill:** add nanny package.json management skill ([#37](https://github.com/davidsneighbour/nanny/issues/37)) ([fbba9f2](https://github.com/davidsneighbour/nanny/commit/fbba9f25e62c17c50048766651241e54c2743390)), closes [#36](https://github.com/davidsneighbour/nanny/issues/36)

### Build

* **chore:** add editorconfig ([f9cbef4](https://github.com/davidsneighbour/nanny/commit/f9cbef45f570922e36306e2bf00835963fa51eea))
* **chore:** configure cspell with en-GB and project dictionary ([9b4bc87](https://github.com/davidsneighbour/nanny/commit/9b4bc871bf58e5083812368323b70da129174e11))
* **deps-dev:** bump @commitlint/cli from 21.2.1 to 21.2.4 ([#57](https://github.com/davidsneighbour/nanny/issues/57)) ([689de45](https://github.com/davidsneighbour/nanny/commit/689de452f5689e47197180f0f5dd209e38365bf8))
* **deps-dev:** bump @commitlint/config-conventional ([#58](https://github.com/davidsneighbour/nanny/issues/58)) ([742eaf8](https://github.com/davidsneighbour/nanny/commit/742eaf84bfa481a7381d9b75ea8e23d08824d17c))
* **deps-dev:** bump @types/node from 26.1.1 to 26.6.6 ([#56](https://github.com/davidsneighbour/nanny/issues/56)) ([5a55726](https://github.com/davidsneighbour/nanny/commit/5a5572664928ab6ade23d574381ce7888a2135d0))
* **deps-dev:** bump cspell from 10.0.1 to 10.5.1 ([#55](https://github.com/davidsneighbour/nanny/issues/55)) ([1443d78](https://github.com/davidsneighbour/nanny/commit/1443d78eb94b98f5b9ab0213b9e8000e5b9709cd))
* **deps-dev:** bump simple-git-hooks from 2.13.1 to 2.14.0 ([#51](https://github.com/davidsneighbour/nanny/issues/51)) ([1867eea](https://github.com/davidsneighbour/nanny/commit/1867eeafff644bbc5929224e61c5e4f52322f52c))
* **deps:** bump actions/checkout from 6.0.2 to 7.0.0 ([#34](https://github.com/davidsneighbour/nanny/issues/34)) ([84bce87](https://github.com/davidsneighbour/nanny/commit/84bce879a1073d72c4d77be1bab152bb12dc68bd))
* **deps:** bump actions/checkout from 7.0.0 to 7.0.1 ([#35](https://github.com/davidsneighbour/nanny/issues/35)) ([b823212](https://github.com/davidsneighbour/nanny/commit/b823212ffd4c55d9cf588b4617c65f5ae173eeb2))
* **deps:** bump actions/setup-node from 6.4.0 to 7.0.0 ([#31](https://github.com/davidsneighbour/nanny/issues/31)) ([952c4d7](https://github.com/davidsneighbour/nanny/commit/952c4d7890660bf5dd2d89dd135efbb1986af7ca))
* **deps:** bump actions/setup-node from 7.0.0 to 7.1.0 ([#54](https://github.com/davidsneighbour/nanny/issues/54)) ([2ec369a](https://github.com/davidsneighbour/nanny/commit/2ec369a55c0090f9dcc4526f53f36129646e465d))
* **deps:** bump confbox from 0.2.4 to 0.3.2 ([#45](https://github.com/davidsneighbour/nanny/issues/45)) ([1e90a58](https://github.com/davidsneighbour/nanny/commit/1e90a581df8bded6c0cfc9524a9cf6ad9accdfb4))
* **deps:** bump ip-address ([#38](https://github.com/davidsneighbour/nanny/issues/38)) ([19d8e29](https://github.com/davidsneighbour/nanny/commit/19d8e294460ee2fab3d829ef78b5db1078af4424))
* **deps:** bump the npm_and_yarn group across 1 directory with 2 updates ([#62](https://github.com/davidsneighbour/nanny/issues/62)) ([2eccb69](https://github.com/davidsneighbour/nanny/commit/2eccb69b3b5a70ea36bcf76c7c04ebfd6988606a))
* **deps:** bump the npm_and_yarn group across 1 directory with 5 updates ([#60](https://github.com/davidsneighbour/nanny/issues/60)) ([9047544](https://github.com/davidsneighbour/nanny/commit/9047544bce4e5376e514b8fef233e0f4dbeb10e1))
* **deps:** update dependency node to v26 ([#53](https://github.com/davidsneighbour/nanny/issues/53)) ([7c05232](https://github.com/davidsneighbour/nanny/commit/7c0523263e4dfad8d0433bd836cb15bf7a831789))
* **deps:** upgrade [@dnbhq](https://github.com/dnbhq) packages and fix markdownlint chain alerts ([#65](https://github.com/davidsneighbour/nanny/issues/65)) ([210f4eb](https://github.com/davidsneighbour/nanny/commit/210f4ebfa9668dce36510b0f6e9d312c6b8be1f3)), references [#63](https://github.com/davidsneighbour/nanny/issues/63)

## [0.5.0](https://github.com/davidsneighbour/nanny/compare/v0.4.1...v0.5.0) (2026-07-23)

### Features

* **check:** add read-only nanny check command ([ad0bf88](https://github.com/davidsneighbour/nanny/commit/ad0bf882481120a511faf6dc9462f87cec4a8ed6)), closes [#15](https://github.com/davidsneighbour/nanny/issues/15)
* **ci:** add commitlint with husky hook and CI enforcement ([2ff88d7](https://github.com/davidsneighbour/nanny/commit/2ff88d77ecdf8ad382150e3840a153d1bf595636)), closes [#12](https://github.com/davidsneighbour/nanny/issues/12)
* **cli:** add --version flag ([1ec8e8c](https://github.com/davidsneighbour/nanny/commit/1ec8e8c4eb4b421a9fef7ef2268f4f2d76e01dc5)), closes [#22](https://github.com/davidsneighbour/nanny/issues/22)
* **config:** support gitignored nanny.config.local.jsonc overrides ([922a2ad](https://github.com/davidsneighbour/nanny/commit/922a2ada582fc37dc4a036d52814a04261f2ae23)), closes [#11](https://github.com/davidsneighbour/nanny/issues/11)
* **editorconfig:** add nanny editorconfig command ([b8a9078](https://github.com/davidsneighbour/nanny/commit/b8a907812fdfbe1fce8d145859cd3ceb9a6dedb6)), closes [#14](https://github.com/davidsneighbour/nanny/issues/14)
* **generate-package:** add --add-keys to extend the preserve list ([072b7c1](https://github.com/davidsneighbour/nanny/commit/072b7c18d677fcdb0d75579369f893e19d706c0c)), closes [#23](https://github.com/davidsneighbour/nanny/issues/23)

### Bug fixes

* **build:** restore outDir/rootDir so npm run build actually emits ([27b8e8e](https://github.com/davidsneighbour/nanny/commit/27b8e8e68c3bfe169829abcf0baa116d924f2e31)), closes [#32](https://github.com/davidsneighbour/nanny/issues/32)
* **ci:** correct dependabot label and remove dead gomod ecosystem ([e95a10d](https://github.com/davidsneighbour/nanny/commit/e95a10db603bd2b49ca11678cb7dd7db0759ff05)), closes [#21](https://github.com/davidsneighbour/nanny/issues/21) [#25](https://github.com/davidsneighbour/nanny/issues/25)
* **ci:** run integration test in CI workflow ([9c37f05](https://github.com/davidsneighbour/nanny/commit/9c37f05f7cbcd1dc740931140a9ec26aa6023644)), closes [#20](https://github.com/davidsneighbour/nanny/issues/20)
* **ci:** update dependabot label to match new type: taxonomy ([45429a3](https://github.com/davidsneighbour/nanny/commit/45429a34f62fbd9760e41608b9bb84b353a096d3)), closes [#21](https://github.com/davidsneighbour/nanny/issues/21)
* **cli:** audit CLI interface for exit codes, help text, and error clarity ([11f352e](https://github.com/davidsneighbour/nanny/commit/11f352efee35977cdb5428a9f3bafca65436fcc1)), closes [pre-#18](https://github.com/davidsneighbour/pre-/issues/18) [#11](https://github.com/davidsneighbour/nanny/issues/11) [#8](https://github.com/davidsneighbour/nanny/issues/8)
* **cli:** stop swallowing per-command --help/-h in stripGlobalFlags ([8c1e5ed](https://github.com/davidsneighbour/nanny/commit/8c1e5edde5e2f0241556b673879e8012fc08256b)), closes [#33](https://github.com/davidsneighbour/nanny/issues/33)
* **deps:** move release tooling to devDependencies ([fa49abc](https://github.com/davidsneighbour/nanny/commit/fa49abc03cbb7c64831c0cbd1a4c993b984fb12c)), closes [#17](https://github.com/davidsneighbour/nanny/issues/17)
* **merge-vscode-config:** remove undocumented .env loading side effect ([4bd7a2f](https://github.com/davidsneighbour/nanny/commit/4bd7a2feb890ec1ba8b137d36d62cb7e8cb78e06)), closes [#24](https://github.com/davidsneighbour/nanny/issues/24)
* **update-package:** scan fragments recursively to match generate-package ([65ac7fd](https://github.com/davidsneighbour/nanny/commit/65ac7fdb5e5a4205c05abf8c86cd39f1421044a1)), closes [#18](https://github.com/davidsneighbour/nanny/issues/18)

### Build

* **deps:** bump actions/checkout from 6.0.2 to 7.0.0 ([#28](https://github.com/davidsneighbour/nanny/issues/28)) ([45fd259](https://github.com/davidsneighbour/nanny/commit/45fd259503495f1d2e52b8f763068a5c834b259a))
* **deps:** update dependencies ([bd7069d](https://github.com/davidsneighbour/nanny/commit/bd7069dc1081cfb104620b9ca6074534ed93d74f))

### Chores

* **project:** update project plan ([ad5f297](https://github.com/davidsneighbour/nanny/commit/ad5f2971678f5c7fc7de825c2c600cba055fd384)), closes [#26](https://github.com/davidsneighbour/nanny/issues/26) [#9](https://github.com/davidsneighbour/nanny/issues/9) [#24](https://github.com/davidsneighbour/nanny/issues/24) [#16](https://github.com/davidsneighbour/nanny/issues/16) [#11](https://github.com/davidsneighbour/nanny/issues/11)

### CI

* **release:** switch npm publish to trusted publishing via OIDC ([ca7c05d](https://github.com/davidsneighbour/nanny/commit/ca7c05d2f18974d30a7f8a31a11cb912ccd8774e)), closes [#13](https://github.com/davidsneighbour/nanny/issues/13)

### Refactoring

* **ci:** migrate commit-msg hook from husky to simple-git-hooks ([7e41884](https://github.com/davidsneighbour/nanny/commit/7e41884917198c343281d011f0388fd1b5554b1c))

## [0.4.1](https://github.com/davidsneighbour/nanny/compare/v0.4.0...v0.4.1) (2026-06-28)

### Bug fixes

* **deps:** update release-it to 20.2.1 to patch undici CVEs ([4851b9e](https://github.com/davidsneighbour/nanny/commit/4851b9e4257f0f0fb843b58e5fe315a84a8eb26e)), closes [#27](https://github.com/davidsneighbour/nanny/issues/27)

### Build

* **fix:** remove .npmrc config ([a4139fe](https://github.com/davidsneighbour/nanny/commit/a4139fe800c7b4c7bf74c2d1aa35354ee3a81527))
* **fix:** use @dnbhq/tsconfig for CLI tsconfig ([b452a92](https://github.com/davidsneighbour/nanny/commit/b452a923feadb381561336c6b3026612e151c67d))

### Chores

* add CLAUDE.md with codebase guidance for Claude Code ([7041fa8](https://github.com/davidsneighbour/nanny/commit/7041fa83afb92ccf9c5544613e0970a96de82ec2))
* add scratch/ to .gitignore ([dcbac3c](https://github.com/davidsneighbour/nanny/commit/dcbac3cb43465c908b016ac47064538096ecd2af))
* **deps:** update dependency node to v24 ([#7](https://github.com/davidsneighbour/nanny/issues/7)) ([01a6272](https://github.com/davidsneighbour/nanny/commit/01a62722c91c51674736939f620852dc6027aa56))

### Documentation

* expand README with ToC, configuration, and all commands ([8dcc93f](https://github.com/davidsneighbour/nanny/commit/8dcc93fa412051c00f86292794d799f233e67bc4))

## [0.4.0](https://github.com/davidsneighbour/nanny/compare/v0.3.0...v0.4.0) (2026-05-19)

### Features

* **config:** add direct config loader dependencies ([b793987](https://github.com/davidsneighbour/nanny/commit/b793987153d28e8f1df3b6382a9d7f0f6d2fab9a))
* **config:** add nanny config loader ([fef1a76](https://github.com/davidsneighbour/nanny/commit/fef1a7650c0afb11ec7535857d0cddf690fb0459))
* **config:** load package generation settings from config ([864a9be](https://github.com/davidsneighbour/nanny/commit/864a9be471621af75373bdc778aca2be911d576c))
* **config:** load package init settings from config ([2c069e7](https://github.com/davidsneighbour/nanny/commit/2c069e7632f234876b872e77dff36ecbbf80b324))
* **config:** load package update settings from config ([fa05238](https://github.com/davidsneighbour/nanny/commit/fa052381a18195b2873e19c5c9b0de513c6b6f8c))
* **config:** resolve package fragments from config ([04d2c78](https://github.com/davidsneighbour/nanny/commit/04d2c78c13d2dea58076171af8b89c1bb65378f3))
* **package:** add configurable package paths ([0cf6d17](https://github.com/davidsneighbour/nanny/commit/0cf6d17cc31df71f3f79e7e2994f71df5ebb376d))
* **package:** support configurable generate package dir ([3c0482e](https://github.com/davidsneighbour/nanny/commit/3c0482e3b18dd755bec1488ce946b2e6b732132b))
* **package:** support configurable init package dir ([06b762d](https://github.com/davidsneighbour/nanny/commit/06b762d376e0df95859555f52a57c5ca4ff64f64))
* **package:** support configurable update package dir ([c2ea335](https://github.com/davidsneighbour/nanny/commit/c2ea335b65b0c5210dc0881b5196723b6da20496))

### Bug fixes

* rework type errors ([446a71f](https://github.com/davidsneighbour/nanny/commit/446a71f7ddc9029454e75ab74935793b5de6fa5a))

### Build

* **deps:** update dependencies ([284a51e](https://github.com/davidsneighbour/nanny/commit/284a51e91bb81e3ab79d42867e4d534ea2622474))

### Documentation

* **config:** document nanny configuration loading ([12a7ca9](https://github.com/davidsneighbour/nanny/commit/12a7ca9b5f5f4b371d92ccf38d1ea9f916d6333e))
* **package:** document configurable package dir ([9c787a4](https://github.com/davidsneighbour/nanny/commit/9c787a468cbb25944ced414e3874ab20399f4067))

### Refactoring

* **config:** avoid undefined config loader options ([9292944](https://github.com/davidsneighbour/nanny/commit/9292944bb97004c8de0e77e731fcf95731b24224))

### Tests

* **package:** cover custom packages dir ([7ee939f](https://github.com/davidsneighbour/nanny/commit/7ee939f7bef640b6653ea53a02a50606efaa85e9))

## [0.3.0](https://github.com/davidsneighbour/nanny/compare/v0.2.0...v0.3.0) (2026-05-19)

### Features

* **package:** add package init command ([cbfe11b](https://github.com/davidsneighbour/nanny/commit/cbfe11b34714ee12008e9a72798b27e29846e137))
* **package:** wire package init command ([97f5b34](https://github.com/davidsneighbour/nanny/commit/97f5b34231e36222aade9fc4fbed0a4298bd1358))

### Bug fixes

* remove static jsonc files ([6d6a75b](https://github.com/davidsneighbour/nanny/commit/6d6a75bf5d23cf297aa2a2a4d7e58233296c5613))

### Build

* **deps:** update dependencies ([c7ca28f](https://github.com/davidsneighbour/nanny/commit/c7ca28ff1686f86bf2de2ed6037e9e5decba16f2))

### Chores

* **package:** add default package fragment ([5072029](https://github.com/davidsneighbour/nanny/commit/507202976955323b2ec8c91b2019d19f1949e344))
* **package:** add starter package fragment ([fc93d1f](https://github.com/davidsneighbour/nanny/commit/fc93d1fae07ae11041c701edfe2bcb77537b94e1))

### CI

* **fix:** cache poisening issue ([0f09bfc](https://github.com/davidsneighbour/nanny/commit/0f09bfccd3a9b1b94fd93e0cfb13696aa6b62560))
* **fix:** move to dnbhq renovate config ([74f091d](https://github.com/davidsneighbour/nanny/commit/74f091de3709af7ae2c329ce041e234bd258d86c))
* **fix:** simplify dependabot cooldown config ([1282273](https://github.com/davidsneighbour/nanny/commit/1282273bf13cc76faf3102a0ab53d0ac02f17ce0))

### Documentation

* **package:** document package init command ([da07776](https://github.com/davidsneighbour/nanny/commit/da07776dc7351e0d3c516ce29831ba1823d634c7))

### Tests

* **package:** add package init test script ([1953c77](https://github.com/davidsneighbour/nanny/commit/1953c779d81f49f800372d1086f44a11e88496f6))
* **package:** verify init roundtrip ([79055e4](https://github.com/davidsneighbour/nanny/commit/79055e4b282f3bd34a135a78210caa97e11d3fdb))

## [0.2.0](https://github.com/davidsneighbour/nanny/compare/v0.1.4...v0.2.0) (2026-05-19)

### Build

* **deps:** bump minimatch from 3.1.5 to 10.2.5 in the npm_and_yarn group across 1 directory ([#4](https://github.com/davidsneighbour/nanny/issues/4)) ([1df1cb4](https://github.com/davidsneighbour/nanny/commit/1df1cb43402b5889343bb43a8925321bdb23dd3a))
* **deps:** bump the npm_and_yarn group across 1 directory with 2 updates ([#5](https://github.com/davidsneighbour/nanny/issues/5)) ([d81f0d5](https://github.com/davidsneighbour/nanny/commit/d81f0d5dcd042295d69ffc271c58fc1f47a5450a))
* **deps:** update dependencies ([7a27367](https://github.com/davidsneighbour/nanny/commit/7a273677ec36084c29ac3479eaf4a54ece7040a8))
* **fix:** add author info to release workflow ([d2876bd](https://github.com/davidsneighbour/nanny/commit/d2876bddb6413b2bbfd1d1febafac8c12c4dca83))
* **fix:** add triggers and fixes to workflow ([11e4284](https://github.com/davidsneighbour/nanny/commit/11e4284ca275672caa719194cfc918a249c4fc28))
* **fix:** adding repository property to package.json for signed provenance ([7aae2f2](https://github.com/davidsneighbour/nanny/commit/7aae2f251a7a2ddb0fa865b26e656f795c382b26))
* **fix:** proper release config for npm package ([62499dc](https://github.com/davidsneighbour/nanny/commit/62499dced96dc77483a7a71ec1260b24fa17948e))
* **fix:** release and publish flow ([#6](https://github.com/davidsneighbour/nanny/issues/6)) ([ffb571a](https://github.com/davidsneighbour/nanny/commit/ffb571a2e10b21bdc15c1972caae7fbad72dd103))
* **fix:** release only manually ([c370550](https://github.com/davidsneighbour/nanny/commit/c3705506f790661bdca67f4c757be772615c5c5c))
* **fix:** release process and setup fixes ([b2d3368](https://github.com/davidsneighbour/nanny/commit/b2d3368695af2e364d4041a810c489ebf22fabe7))
* **fix:** update release workflow ([6f75619](https://github.com/davidsneighbour/nanny/commit/6f75619b2ce3fd106dbc134ee50de3098066dd7d))
* **fix:** update release workflow to build before release ([4972ab6](https://github.com/davidsneighbour/nanny/commit/4972ab68cfac4907c864735b7b1cd8d344c98dcf))
* switch to release-it or releases ([1fd9541](https://github.com/davidsneighbour/nanny/commit/1fd9541fd0686c9778d9a905b5a5a6b8939fab59))

### Chores

* **deps:** update actions/checkout action to v6 ([#2](https://github.com/davidsneighbour/nanny/issues/2)) ([5e14504](https://github.com/davidsneighbour/nanny/commit/5e1450442bae452cbc9885f5359b9e6cddde4701))
* **deps:** update actions/setup-node action to v6 ([fa13cb2](https://github.com/davidsneighbour/nanny/commit/fa13cb2ac2a99258045d3dd5c6618b0a8a89f49e))
* ignore .npmrc ([6db6eb0](https://github.com/davidsneighbour/nanny/commit/6db6eb0bbe3efe40a314cf62d315f0a66dce9917))

### CI

* **vscode:** update VSCode extensions ([222b063](https://github.com/davidsneighbour/nanny/commit/222b063afe7777cb3c497e5d86340a61ae144ed8))

### Refactoring

* remove glob in favour of fast-glob ([d6241a1](https://github.com/davidsneighbour/nanny/commit/d6241a178347f793302995db011522ebed34c7ba))

All notable changes to this project will be documented in this file. See [commit-and-tag-version](https://github.com/absolute-version/commit-and-tag-version) for commit guidelines.

## [0.1.4](https://github.com/davidsneighbour/nanny/compare/v0.1.3...v0.1.4) (2026-02-22)

## [0.1.3](https://github.com/davidsneighbour/nanny/compare/v0.1.2...v0.1.3) (2026-02-22)

## [0.1.2](https://github.com/davidsneighbour/nanny/compare/v0.1.1...v0.1.2) (2026-02-22)
