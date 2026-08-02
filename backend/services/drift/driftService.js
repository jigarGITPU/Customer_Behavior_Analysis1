class DriftService {
  constructor() {
    this.isAvailable = false;
  }
  
  async process(data) {
    throw new Error('DriftService is not yet implemented. Coming in Phase 2.');
  }
}

module.exports = new DriftService();
