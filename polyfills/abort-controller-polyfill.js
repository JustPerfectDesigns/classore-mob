if (typeof AbortSignal.prototype.throwIfAborted !== 'function') {
	AbortSignal.prototype.throwIfAborted = function () {
		if (this.aborted) {
			throw new Error('Aborted')
		}
	}
}