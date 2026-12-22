<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import util from '../assets/ts/util'

const file = ref<File>()
const errorMessage = ref('')
const imgLoaded = ref(false)
const red = ref(0)
const green = ref(0)
const blue = ref(0)
const picking = ref(false)
const downloadUrl = ref('#')
const fileName = ref('')
const isGray = ref(false)

const colorCode = computed(() => util.getColorCode(red.value, green.value, blue.value))
const colorDetail = computed(() => `R:${red.value}　G:${green.value}　B:${blue.value}`)
const colorFontClass = computed(() => util.getFontClass(red.value, green.value, blue.value))

let canvas: HTMLCanvasElement
let context: CanvasRenderingContext2D
// 加工は常にこのカラー画像に対して行い、モノクロは表示する時にだけ適用する。
let colorImage: ImageData

onMounted(() => {
  canvas = document.getElementById('canvas') as HTMLCanvasElement
  context = canvas.getContext('2d', { willReadFrequently: true })!
})

const loadImage = async () => {
  reset()
  const selected = file.value
  if (!selected)
    return
  const img = new Image()
  const url = URL.createObjectURL(selected)
  img.src = url
  try {
    await img.decode()
    // 読み込み中に別の画像が選ばれた場合は、古い方を描画しない。
    if (file.value === selected)
      drawImage(img)
  } catch {
    if (file.value === selected)
      errorMessage.value = '画像を読み込めませんでした。別のファイルを選択してください。'
  } finally {
    URL.revokeObjectURL(url)
  }
}

const drawImage = (img: HTMLImageElement) => {
  const imgWidth = img.naturalWidth, imgHeight = img.naturalHeight
  const { canvasWidth, canvasHeight } = util.calcCanvasSize(imgWidth, imgHeight)
  ;[canvas.width, canvas.height] = [canvasWidth, canvasHeight]
  context.drawImage(img, 0, 0, imgWidth, imgHeight, 0, 0, canvasWidth, canvasHeight)
  colorImage = context.getImageData(0, 0, canvas.width, canvas.height)
  imgLoaded.value = true
  enablePicker()
}

const enablePicker = () => {
  canvas.style.cursor = 'pointer'
  picking.value = true
}

const disablePicker = () => {
  canvas.style.cursor = 'default'
  picking.value = false
}

const pickColor = (e: MouseEvent) => {
  // 画面の幅に合わせて縮小表示されている場合があるため、canvas 上の座標に直す。
  const x = e.offsetX * canvas.width / canvas.clientWidth
  const y = e.offsetY * canvas.height / canvas.clientHeight
  const pixel = context.getImageData(x, y, 1, 1)
  ;[red.value, green.value, blue.value] = [pixel.data[0], pixel.data[1], pixel.data[2]]
}

const togglePicker = (e: MouseEvent) => {
  // タッチ操作では mousemove が続けて発生しないため、タップした位置の色もここで拾う。
  pickColor(e)
  picking.value ? disablePicker() : enablePicker()
}

const flipHorizontal = () => {
  const { data, width, height } = colorImage
  const copy = data.slice()
  let i, j
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      i = (width * y + x) * 4
      j = (width * (y + 1) - (x + 1)) * 4
      ;[data[i], data[i + 1], data[i + 2], data[i + 3]] = [copy[j], copy[j + 1], copy[j + 2], copy[j + 3]]
    }
  }
  render()
}

const rotate180 = () => {
  const { data } = colorImage
  const copy = data.slice()
  let j
  for (let i = 0; i < data.length; i += 4) {
    j = data.length - 4 - i
    ;[data[i], data[i + 1], data[i + 2], data[i + 3]] = [copy[j], copy[j + 1], copy[j + 2], copy[j + 3]]
  }
  render()
}

const invertColor = () => {
  const { data } = colorImage
  for (let i = 0; i < data.length; i += 4) {
    [data[i], data[i + 1], data[i + 2]] = [255 - data[i], 255 - data[i + 1], 255 - data[i + 2]]
  }
  render()
}

const toggleGrayscale = () => {
  isGray.value = !isGray.value
  render()
}

const toGrayscale = (imgData: ImageData) => {
  const gray = structuredClone(imgData)
  const { data } = gray
  let average
  for (let i = 0; i < data.length; i += 4) {
    average = (data[i] + data[i + 1] + data[i + 2]) / 3
    ;[data[i], data[i + 1], data[i + 2]] = [average, average, average]
  }
  return gray
}

const render = () => {
  context.putImageData(isGray.value ? toGrayscale(colorImage) : colorImage, 0, 0)
  enablePicker()
}

const download = () => {
  if (!file.value || !imgLoaded.value)
    return
  fileName.value = `${file.value.name.replace(/\.\w+$/, '')}_${util.getYmdhms()}.png`
  downloadUrl.value = canvas.toDataURL()
}

const clear = () => {
  file.value = undefined
  reset()
}

const reset = () => {
  imgLoaded.value = false
  isGray.value = false
  errorMessage.value = ''
  ;[red.value, green.value, blue.value] = [0, 0, 0]
  downloadUrl.value = '#'
  fileName.value = ''
}
</script>

<template>
  <v-app-bar color="#202124">
    <v-app-bar-title class="text-white text-headline-large font-weight-bold">
      Image Manipulation
    </v-app-bar-title>
  </v-app-bar>
  <v-container>
    <v-row class="mt-0">
      <v-col cols="12">
        <v-file-input
          variant="outlined"
          label="画像を選択"
          accept="image/*"
          show-size
          prepend-icon="mdi-camera"
          v-model="file"
          :error-messages="errorMessage"
          @update:model-value="loadImage"
        />
      </v-col>
    </v-row>
    <v-row class="mt-0">
      <v-col cols="6">
        <v-btn
          theme="dark"
          class="text-white font-weight-bold"
          block
          prepend-icon="mdi-flip-horizontal"
          :disabled="!imgLoaded"
          @click="flipHorizontal"
        >
          左右反転
        </v-btn>
      </v-col>
      <v-col cols="6">
        <v-btn
          theme="dark"
          class="text-white font-weight-bold"
          block
          prepend-icon="mdi-rotate-3d-variant"
          :disabled="!imgLoaded"
          @click="rotate180"
        >
          180°回転
        </v-btn>
      </v-col>
    </v-row>
    <v-row>
      <v-col cols="6">
        <v-btn
          theme="dark"
          class="text-white font-weight-bold"
          block
          prepend-icon="mdi-invert-colors"
          :disabled="!imgLoaded"
          @click="invertColor"
        >
          色反転
        </v-btn>
      </v-col>
      <v-col cols="6">
        <v-btn
          theme="dark"
          class="text-white font-weight-bold"
          block
          prepend-icon="mdi-invert-colors-off"
          :disabled="!imgLoaded"
          @click="toggleGrayscale"
        >
          カラー ⇔ モノクロ
        </v-btn>
      </v-col>
    </v-row>
    <v-row>
      <v-col cols="6">
        <v-btn
          color="#0000a8"
          class="text-white font-weight-bold"
          block
          prepend-icon="mdi-download"
          :href="downloadUrl"
          :download="fileName"
          :disabled="!imgLoaded"
          @click="download"
        >
          ダウンロード
        </v-btn>
      </v-col>
      <v-col cols="6">
        <v-btn
          color="#a80000"
          class="text-white font-weight-bold"
          block
          prepend-icon="mdi-delete"
          @click="clear"
        >
          クリア
        </v-btn>
      </v-col>
    </v-row>
    <v-row :class="imgLoaded ? '' : 'hidden'">
      <v-col cols="12">
        <v-card :color="colorCode" :class="colorFontClass" width="200">
          <template v-slot:title>
            {{ colorCode }}
          </template>
          <v-card-text class="font-weight-bold">
            {{ colorDetail }}
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
    <v-row :class="imgLoaded ? '' : 'hidden'">
      <v-col cols="12">
        <canvas id="canvas" @mousemove="picking && pickColor($event)" @click="togglePicker"></canvas>
      </v-col>
    </v-row>
  </v-container>
</template>

<style>
main {
  background-color: #e9e4c5;
}

#canvas {
  max-width: 100%;
  border: 1px #808080 solid;
}

.v-card-title {
  font-weight: bold !important;
}

.hidden {
  display: none !important;
}
</style>
