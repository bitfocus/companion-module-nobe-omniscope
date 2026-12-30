import { InstanceBase } from '@companion-module/base'
import { getActions } from './actions.js'
import { getConfigFields } from './config.js'
import { OmniScope } from './omniscope.js'
import { UpgradeScripts } from './upgrades.js'

export { UpgradeScripts }

export default class OmniScopeInstance extends InstanceBase {
	/** @type {OmniScope | undefined} */
	device

	async init(config) {
		this.setActionDefinitions(getActions(this))
		await this.configUpdated(config)
	}

	async configUpdated({ host, port }) {
		await this.destroy()
		this.device = new OmniScope(
			{ host, port },
			{
				onStatus: (status, message) => this.updateStatus(status, message),
				onLog: (level, message) => this.log(level, message),
			},
		)
		this.device.connect()
	}

	async destroy() {
		this.device?.destroy()
		this.device = undefined
	}

	getConfigFields() {
		return getConfigFields()
	}
}
