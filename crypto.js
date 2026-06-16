import aesjs from 'aes-js'

const cSharpHeader = [0, 1, 0, 0, 0, 255, 255, 255, 255, 1, 0, 0, 0, 0, 0, 0, 0, 6, 1, 0, 0, 0]
const aesKey = StringToBytes('UKu52ePUBwetZ9wNX88o54dnfKRu0T1l')
const ecb = new aesjs.ModeOfOperation.ecb(aesKey)

var BASE64_ARRAY = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=".split("").map(c => c.charCodeAt(0))
var BASE64_DECODE_TABLE = new Map(BASE64_ARRAY.map((ord, i) => [ord, i]))

export function base64Decode(buffer){
    buffer = new Uint8Array(buffer).slice()
    buffer = buffer.map(v => BASE64_DECODE_TABLE.get(v))
    { let p = buffer.indexOf(64); buffer = buffer.subarray(0, p != -1 ? p : buffer.length)}
    var output = new Uint8Array(3 * buffer.length / 4) 
    let continuous = Math.floor(buffer.length / 4) * 4 
    for (let i = 0; i < continuous; i+=4){
        let k = 3 * i / 4 
        output[k] = buffer[i] << 2 | buffer[i+1] >> 4
        output[k+1] = (buffer[i+1] & 0x0F) << 4 | buffer[i+2] >> 2
        output[k+2] = (buffer[i+2] & 0x03) << 6 | buffer[i+3] 
    }
    if (buffer[continuous] != undefined){
        let k = 3 * continuous / 4 
        output[k] = buffer[continuous] << 2 | buffer[continuous+1] >> 4
        if (buffer[continuous+2] != undefined){
            output[k+1] = (buffer[continuous+1] & 0x0F) << 4 | buffer[continuous+2] >> 2
        }
    }
    return output
}

export function AESDecrypt(bytes){
    let data = ecb.decrypt(bytes)
    data = data.subarray(0, -data[data.length-1]) 
    return data
}

export function StringToBytes(string){
    return new TextEncoder().encode(string) 
}

export function BytesToString(bytes){
    return new TextDecoder().decode(bytes)
}

export function RemoveHeader(bytes){
    bytes = bytes.subarray(cSharpHeader.length, bytes.length - 1) 
 
    let lengthCount = 0 
    for (let i = 0; i < 5; i++){
        lengthCount++
        if ((bytes[i] & 0x80) == 0){ 
            break  
        }
    }
    bytes = bytes.subarray(lengthCount)

    return bytes 
}

export function decode(bytes){
    bytes = bytes.slice() 
    bytes = RemoveHeader(bytes)
    bytes = base64Decode(bytes)
    bytes = AESDecrypt(bytes)
    return BytesToString(bytes)
}