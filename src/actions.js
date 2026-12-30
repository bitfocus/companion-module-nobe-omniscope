// OmniScope counts channels from 0
const CHANNELS = Array.from({ length: 32 }, (_, i) => ({ id: String(i), label: `Channel ${i + 1}` }))

export function getActions(instance) {
	return {
		triggerChannel: {
			name: 'Trigger Channel',
			options: [{ type: 'dropdown', id: 'channel', label: 'Channel', default: '0', choices: CHANNELS }],
			callback: ({ options }) => instance.device?.trigger(Number(options.channel)),
		},
	}
}
