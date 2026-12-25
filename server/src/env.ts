import { config as dotEnvConfig } from 'dotenv';
import * as path from 'path';

const envPath = path.join(__dirname, '.env');

dotEnvConfig({
    path: envPath
});
