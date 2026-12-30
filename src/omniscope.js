import { InstanceStatus } from '@companion-module/base'

const RECONNECT_FIRST = 1000
const RECONNECT_MAX = 10_000
const CONNECT_TIMEOUT = 5000

export class OmniScope {
	#url
	#events
	/** @type {WebSocket | undefined} */
	#socket
	#timer
	#wait = RECONNECT_FIRST

	/**
	 * @param {{ host: string, port: number }} options
	 * @param {{ onStatus: Function, onLog: Function }} events
	 */
	constructor({ host, port }, events) {
		const address = host?.trim()
		if (address) this.#url = `ws://${address.includes(':') ? `[${address}]` : address}:${port}/`
		this.#events = events
	}

	connect() {
		this.#close()
		if (!this.#url) {
			this.#events.onStatus(InstanceStatus.BadConfig, 'Enter the address of the OmniScope computer')
			return
		}
		this.#events.onStatus(InstanceStatus.Connecting)
		let socket
		try {
			socket = new WebSocket(this.#url)
		} catch {
			this.#events.onStatus(InstanceStatus.BadConfig, 'The address is not valid')
			return
		}
		this.#socket = socket
		this.#timer = setTimeout(() => this.#lost('OmniScope does not answer'), CONNECT_TIMEOUT)
		socket.addEventListener('open', () => {
			if (socket !== this.#socket) return
			clearTimeout(this.#timer)
			this.#wait = RECONNECT_FIRST
			this.#events.onStatus(InstanceStatus.Ok)
		})
		socket.addEventListener('close', () => {
			if (socket === this.#socket) this.#lost('Not connected. Is OmniScope running?')
		})
		// Always followed by a close event
		socket.addEventListener('error', () => {})
	}

	destroy() {
		this.#close()
	}

	/** @param {number} channel counted from 0 */
	trigger(channel) {
		if (this.#socket?.readyState !== WebSocket.OPEN) {
			this.#events.onLog('warn', 'Not connected to OmniScope, so the trigger was not sent')
			return
		}
		this.#socket.send(JSON.stringify({ action: channel, event: 'testEvent' }))
	}

	#lost(reason) {
		this.#close()
		this.#events.onStatus(InstanceStatus.ConnectionFailure, reason)
		this.#timer = setTimeout(() => this.connect(), this.#wait)
		this.#wait = Math.min(this.#wait * 2, RECONNECT_MAX)
	}

	#close() {
		clearTimeout(this.#timer)
		const socket = this.#socket
		this.#socket = undefined
		socket?.close()
	}
}
