class AgentService {
  constructor() {
    this.isAvailable = false;
  }
  
  async process(data) {
    throw new Error('AgentService is not yet implemented. Coming in Phase 2.');
  }
}

module.exports = new AgentService();
