// Morse dictionary
const MORSE = {
	a: '.-',
	b: '-...',
	c: '-.-.',
	d: '-..',
	e: '.',
	f: '..-.',
	g: '--.',
	h: '....',
	i: '..',
	j: '.---',
	k: '-.-',
	l: '.-..',
	m: '--',
	n: '-.',
	o: '---',
	p: '.--.',
	q: '--.-',
	r: '.-.',
	s: '...',
	t: '-',
	u: '..-',
	v: '...-',
	w: '.--',
	x: '-..-',
	y: '-.--',
	z: '--..',
	0: '-----',
	1: '.----',
	2: '..---',
	3: '...--',
	4: '....-',
	5: '.....',
	6: '-....',
	7: '--...',
	8: '---..',
	9: '----.',
	' ': '/',
}

const textInput = document.getElementById('textInput')
const morseOutput = document.getElementById('morseOutput')
const playBtn = document.getElementById('playBtn')
const pauseBtn = document.getElementById('pauseBtn')
const wpmSlider = document.getElementById('wpm')
const signal = document.getElementById('signal')

let audioCtx
let isPlaying = false
let isPaused = false
let playIndex = 0
let currentMorse = ''

// Live text → morse
textInput.addEventListener('input', () => {
	morseOutput.value = [...textInput.value.toLowerCase()]
		.map((c) => MORSE[c] || '')
		.join(' ')
})

// Timing unit (ms)
function unitTime() {
	return 1200 / wpmSlider.value
}

// Tone generator
function playTone(duration) {
	if (!audioCtx) audioCtx = new AudioContext()

	const osc = audioCtx.createOscillator()
	const gain = audioCtx.createGain()

	osc.frequency.value = 700
	osc.connect(gain)
	gain.connect(audioCtx.destination)

	osc.start()
	visualize(true)

	setTimeout(() => {
		osc.stop()
		visualize(false)
	}, duration)
}

// Visual signal
function visualize(on) {
	signal.style.width = on ? '100%' : '0%'
}

// Playback engine (pause-safe)
async function playMorse() {
	isPlaying = true
	isPaused = false

	const unit = unitTime()

	while (playIndex < currentMorse.length && isPlaying) {
		if (isPaused) {
			await sleep(50)
			continue
		}

		const symbol = currentMorse[playIndex]

		if (symbol === '.') {
			playTone(unit)
			await sleep(unit * 2)
		} else if (symbol === '-') {
			playTone(unit * 3)
			await sleep(unit * 4)
		} else if (symbol === ' ') {
			await sleep(unit * 2)
		} else if (symbol === '/') {
			await sleep(unit * 6)
		}

		playIndex++
	}

	// Finished
	if (playIndex >= currentMorse.length) {
		isPlaying = false
		isPaused = false
		playIndex = 0
		pauseBtn.textContent = '⏸ Pause'
	}
}

function sleep(ms) {
	return new Promise((res) => setTimeout(res, ms))
}

// Play button
playBtn.addEventListener('click', () => {
	if (!isPlaying) {
		currentMorse = morseOutput.value
		playIndex = 0
		playMorse()
	}
})

// Pause / Resume button
pauseBtn.addEventListener('click', () => {
	if (!isPlaying) return

	isPaused = !isPaused
	pauseBtn.textContent = isPaused ? '▶ Resume' : '⏸ Pause'
})
