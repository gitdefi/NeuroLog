// TODO: Awaiting Shelby Early Access API Keys
// Currently mocking the hot storage read/writes for UI testing purposes.

const mockLocalDB: any[] = [];

export async function writeAgentLogToShelby(agentId: string, payload: any) {
    /* 
     * Planned implementation with Shelby Protocol:
     * const tx = await shelbyClient.hotStore.write({
     *   network: 'aptos',
     *   node: 'high-performance',
     *   data: payload
     * });
     */
    console.log(`[MOCK] Writing high-frequency data to Shelby for agent ${agentId}`);
    const entry = { agentId, timestamp: Date.now(), ...payload };
    mockLocalDB.push(entry);
    return entry;
}

export async function readAgentLogsFromShelby(agentId: string, limit: number = 50) {
    /* 
     * Planned implementation with Shelby Protocol:
     * const logs = await shelbyClient.hotStore.read({
     *   network: 'aptos',
     *   query: { agentId },
     *   limit: limit
     * });
     */
    console.log(`[MOCK] Reading high-frequency data from Shelby for agent ${agentId}`);
    return mockLocalDB
        .filter(log => log.agentId === agentId)
        .sort((a, b) => b.timestamp - a.timestamp)
        .slice(0, limit);
}
