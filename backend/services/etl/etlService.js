class EtlService {
  constructor() {
    this.isAvailable = false;
  }
  
  async process(data) {
    throw new Error('EtlService is not yet implemented. Coming in Phase 2.');
  }
}

module.exports = new EtlService();
