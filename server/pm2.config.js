module.exports = {
    apps: [
        {
            name: 'umnik2',
            script: './app.js',
            cwd: '/var/www/umnik/server-new/',
            instances: '1',
            autorestart: true,
            watch: false,
            max_memory_restart: '456M',
            vizion: false,
            env: {
                NODE_ENV: 'production',
                IS_PRODUCTION: 1,
                DEFAULT_LOCALE: 'ru',
                FORCED_LOCALE: 'ru',
                WIN_ROUND_POINTS: 5,
                APP_NAME: 'umnik',
                APP_PORT: '9002',
                GAME_URL: 'https://play.umnikgame.ru',
                DB_HOST: 'localhost',
                DB_USERNAME: 'memoton',
                DB_PASSWORD: '@m<h;FKsny8L3',
                DB_DATABASE: 'memoton',
                DATABASE_URL:
                    'mysql://memoton:@m<h;FKsny8L3@localhost/memoton?schema=public&connection_limit=10',
                SOCKET_IO_PATH: '/io/',
                YANDEX_SECRET: '', // TODO: umnik app secret
                VK_SECRET: '', // TODO: umnik app secret
                VK_API_KEY: '', // TODO: umnik app secret
                VK_APP_ID: '4533532',
                TG_BOT_TOKEN: '',
                TG_BOT_NAME: '',
                OK_SECRET: '', // TODO: umnik app secret
            },
        },
    ],
};
