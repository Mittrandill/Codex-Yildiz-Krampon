import {build} from '../P0/node_modules/esbuild/lib/main.js'
import {fileURLToPath} from 'node:url'
import {pixelPack} from './pixel-pack.mjs'
process.chdir(fileURLToPath(new URL('.', import.meta.url)))
await build({absWorkingDir:process.cwd(),entryPoints:{oyun:'./main.js',dunya:'./kasaba.js'},plugins:[pixelPack],bundle:true,minify:true,outdir:'.',loader:{'.png':'dataurl'},legalComments:'eof',nodePaths:[fileURLToPath(new URL('../P0/node_modules', import.meta.url))]})
