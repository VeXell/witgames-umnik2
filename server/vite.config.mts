import { type ChildProcess, spawn } from 'node:child_process';
import { builtinModules } from 'node:module';
import path from 'node:path';
import { type Plugin, defineConfig, loadEnv } from 'vite';

/**
 * Restarts the built server after every rebuild in watch mode (`npm run dev`)
 */
const runServer = (entry: string, env: Record<string, string>): Plugin => {
    let child: ChildProcess | undefined;

    const stop = () => {
        if (child && child.exitCode === null) {
            child.kill('SIGTERM');
        }

        child = undefined;
    };

    process.on('exit', stop);

    return {
        name: 'run-server',
        apply: 'build',
        writeBundle() {
            if (!this.meta.watchMode) {
                return;
            }

            stop();

            child = spawn(process.execPath, ['--enable-source-maps', entry], {
                stdio: 'inherit',
                env: { ...env, ...process.env },
            });
        },
    };
};

export default defineConfig(({ mode }) => {
    const isDevelopment = mode === 'development';
    const outDir = path.resolve(import.meta.dirname, isDevelopment ? 'dev' : 'build');

    return {
        build: {
            ssr: true,
            target: 'node22',
            outDir,
            // Build directory also contains copied node_modules and pm2 config
            emptyOutDir: false,
            minify: false,
            sourcemap: isDevelopment,
            rollupOptions: {
                // src/env.ts is a separate entry (env.js). Bundler hoists all external requires
                // above inlined module code, so as a chunk it is required by app.js first,
                // before @vexell/witgames-server reads process.env
                input: {
                    app: path.resolve(import.meta.dirname, 'src/index.ts'),
                    env: path.resolve(import.meta.dirname, 'src/env.ts'),
                },
                external: [...builtinModules, ...builtinModules.map((name) => `node:${name}`)],
                output: {
                    // witgames-server is a CommonJS package imported by deep paths (dist/...)
                    format: 'cjs',
                    entryFileNames: '[name].js',
                },
            },
        },
        ssr: {
            // Do not bundle dependencies. They are installed next to app.js on the server
            noExternal: [],
        },
        plugins: [runServer(path.join(outDir, 'app.js'), loadEnv(mode, import.meta.dirname, ''))],
    };
});
