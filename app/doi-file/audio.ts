import { ConversionError } from "./formats";

const rate = 44100;
const limit = 300;

function duration(file: File) {
  return new Promise<number>((resolve, reject) => {
    const media = document.createElement("audio");
    const url = URL.createObjectURL(file);
    const finish = () => {
      clearTimeout(timeout);
      URL.revokeObjectURL(url);
      media.onloadedmetadata = media.onerror = null;
      if (Number.isFinite(media.duration)) resolve(media.duration);
      else reject(new ConversionError("Trình duyệt không đọc được thời lượng hoặc định dạng âm thanh này."));
    };
    const timeout = setTimeout(finish, 10000);
    media.onloadedmetadata = media.onerror = finish;
    media.preload = "metadata";
    media.src = url;
  });
}

function samples(values: Float32Array) {
  const buffer = new Int16Array(values.length);
  for (let i = 0; i < buffer.length; i++) {
    buffer[i] = Math.max(-32768, Math.min(32767, Math.round(values[i] * 32768)));
  }
  return buffer;
}

export function wav(channels: Int16Array[]) {
  const size = channels[0].length * channels.length * 2;
  const data = new DataView(new ArrayBuffer(44 + size));
  function tag(offset: number, name: string) {
    for (let i = 0; i < name.length; i++) data.setUint8(offset + i, name.charCodeAt(i));
  }
  tag(0, "RIFF");
  data.setUint32(4, 36 + size, true);
  tag(8, "WAVEfmt ");
  data.setUint32(16, 16, true);
  data.setUint16(20, 1, true);
  data.setUint16(22, channels.length, true);
  data.setUint32(24, rate, true);
  data.setUint32(28, rate * channels.length * 2, true);
  data.setUint16(32, channels.length * 2, true);
  data.setUint16(34, 16, true);
  tag(36, "data");
  data.setUint32(40, size, true);
  let offset = 44;
  for (let i = 0; i < channels[0].length; i++) {
    for (const ch of channels) {
      data.setInt16(offset, ch[i], true);
      offset += 2;
    }
  }
  return new Blob([data.buffer], { type: "audio/wav" });
}

export async function convertAudio(file: File, target: "mp3" | "wav") {
  const tooLong = new ConversionError("Hãy chọn đoạn âm thanh hoặc video dài tối đa 5 phút.");
  if (await duration(file) > limit) throw tooLong;
  const context = new OfflineAudioContext(2, 1, rate);
  const audio = await context.decodeAudioData(await file.arrayBuffer()).catch(() => {
    throw new ConversionError("Không có âm thanh hoặc trình duyệt không giải mã được tệp này.");
  });
  if (audio.duration > limit + 0.1) throw tooLong;
  if (audio.numberOfChannels > 2) throw new ConversionError("Chỉ hỗ trợ âm thanh mono hoặc stereo.");
  const channels = Array.from({ length: audio.numberOfChannels }, (_, i) => samples(audio.getChannelData(i)));
  if (target === "wav") return wav(channels);

  const { Mp3Encoder } = await import("@breezystack/lamejs");
  const encoder = new Mp3Encoder(channels.length, rate, 160);
  const chunks: BlobPart[] = [];
  for (let i = 0; i < audio.length; i += 1152) {
    const block = encoder.encodeBuffer(channels[0].subarray(i, i + 1152), channels[1]?.subarray(i, i + 1152));
    if (block.length) chunks.push(Uint8Array.from(block));
    if (i % (1152 * 64) === 0) await new Promise((resolve) => setTimeout(resolve, 0));
  }
  chunks.push(Uint8Array.from(encoder.flush()));
  return new Blob(chunks, { type: "audio/mpeg" });
}

