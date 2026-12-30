// Companion counts how many of these have run, so only ever append to this list
export const UpgradeScripts = [
	// 2.0.0: renamed the action, and the port was text
	(_context, { config, actions }) => {
		const result = { updatedConfig: null, updatedActions: [], updatedFeedbacks: [] }
		if (config && typeof config.port !== 'number') {
			const port = parseInt(config.port)
			config.port = port >= 1 && port <= 65535 ? port : 4475
			result.updatedConfig = config
		}
		for (const action of actions) {
			if (action.actionId !== 'channels') continue
			action.actionId = 'triggerChannel'
			action.options = { channel: action.options.channels ?? { isExpression: false, value: '0' } }
			result.updatedActions.push(action)
		}
		return result
	},
]
