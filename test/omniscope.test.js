import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getActions } from '../src/actions.js'
import { UpgradeScripts } from '../src/upgrades.js'

const fixed = (value) => ({ isExpression: false, value })
const upgrade = (props) => UpgradeScripts[0]({}, { config: null, actions: [], feedbacks: [], ...props })

test('existing buttons keep their channel', () => {
	const expression = { isExpression: true, value: '$(custom:channel)' }
	const actions = [
		{ actionId: 'channels', options: { channels: fixed('31') } },
		{ actionId: 'channels', options: { channels: expression } },
		{ actionId: 'triggerChannel', options: { channel: fixed('4') } },
	]
	assert.equal(upgrade({ actions }).updatedActions.length, 2)
	assert.deepEqual(actions, [
		{ actionId: 'triggerChannel', options: { channel: fixed('31') } },
		{ actionId: 'triggerChannel', options: { channel: expression } },
		{ actionId: 'triggerChannel', options: { channel: fixed('4') } },
	])
	const { triggerChannel } = getActions({})
	assert.ok(triggerChannel.options[0].choices.some(({ id }) => id === actions[0].options.channel.value))
})

test('the port becomes a number', () => {
	assert.equal(upgrade({ config: { host: '10.0.0.1', port: '4480' } }).updatedConfig.port, 4480)
	assert.equal(upgrade({ config: { host: '10.0.0.1', port: '' } }).updatedConfig.port, 4475)
	assert.equal(upgrade({ config: { host: '10.0.0.1', port: 4480 } }).updatedConfig, null)
})
