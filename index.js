import fs from 'node:fs'
import { decode } from './crypto.js'
import chokidar from 'chokidar'
import path from 'path'

// const pathSave = 'C:/Users/T-GAMER/AppData/LocalLow/Team Cherry/Hollow Knight/user4.dat'
const num = '4'
const localLow = path.join(process.env.APPDATA, '..', 'LocalLow').replaceAll('\\', '/')
const pathSave = `${localLow}/Team Cherry/Hollow Knight/user${num}.dat`
const pathBackup = `${localLow}/HollowKnightSteelsoulBKP/user${num}.dat`

// playerData.permadeathMode
// ------------------------------
// 0 -> save normal
// 1 -> Steel Soul ativo
// 2 -> Steel Soul derrotado/morto

function copySave(pathSave, pathBackup) {
    fs.copyFile(pathSave, pathBackup, () => {
        console.log('save copiado')
    })
}

function pasteSave(pathSave, pathBackup) {
    fs.copyFile(pathBackup, pathSave, () => {
        console.log('save recuperado')
    })
}

function handleDeath(pathSave, pathBackup) {
    const decryptedSave = JSON.parse(decode(new Uint8Array(fs.readFileSync(pathSave))))

    if (decryptedSave.playerData.permadeathMode == 2) {
        console.log('foi derrotado, recuperando...')
        pasteSave(pathSave, pathBackup)
        return
    }

    else if (decryptedSave.playerData.permadeathMode == 1) {
        console.log('tá vivo, copiando...')
        copySave(pathSave, pathBackup)
        return
    }
}

const watcher = chokidar.watch(pathSave, {
    persistent: true,
    ignoreInitial: true,
    awaitWriteFinish: {
        stabilityThreshold: 500,
        pollInterval: 100
    },
})

watcher.on('change', async () => {
    handleDeath(pathSave, pathBackup)
})

console.log('Monitorando Save...')
