class MlService {
  constructor() {
    this.isAvailable = false;
  }
  
  async process(data) {
    throw new Error('MlService is not yet implemented. Coming in Phase 2.');
  }
}

module.exports = new MlService();
