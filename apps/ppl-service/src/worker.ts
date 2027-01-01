import { parentPort, workerData } from 'node:worker_threads';
import { checkFiles } from './check';

parentPort!.postMessage(checkFiles(workerData));
