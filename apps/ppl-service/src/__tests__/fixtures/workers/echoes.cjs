require('node:worker_threads').parentPort.postMessage(require('node:worker_threads').workerData.args[0]);
