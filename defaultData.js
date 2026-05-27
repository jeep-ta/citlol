function getDefaultData() {
  return {
    teams: [
      { id: 1, name: "Cipher Squad", section: "BSIT 3A", members: [
        { name: "Player 1", ign: "DarkRiftX", role: "captain" },
        { name: "Player 2", ign: "VoidCaller", role: "player" },
        { name: "Player 3", ign: "NightBane99", role: "player" },
        { name: "Player 4", ign: "PixelCrush", role: "player" },
        { name: "Player 5", ign: "ZeroCool_PH", role: "player" },
        { name: "Sub Player", ign: "IronSub1", role: "sub" }
      ], status: "confirmed", createdAt: "2025-03-20T10:00:00Z" },
      { id: 2, name: "Null Pointer", section: "BSIT 2B", members: [
        { name: "Player 1", ign: "EchoKing", role: "captain" },
        { name: "Player 2", ign: "ByteRage", role: "player" },
        { name: "Player 3", ign: "SilverBolt7", role: "player" },
        { name: "Player 4", ign: "GhostPoke", role: "player" },
        { name: "Player 5", ign: "NullX", role: "player" },
        { name: "Sub Player", ign: "SubNull", role: "sub" }
      ], status: "confirmed", createdAt: "2025-03-20T11:00:00Z" },
      { id: 3, name: "Stack Overflow", section: "BSCS 3B", members: [
        { name: "Player 1", ign: "LoopMaster", role: "captain" },
        { name: "Player 2", ign: "RecurseX", role: "player" },
        { name: "Player 3", ign: "FunctionKing", role: "player" },
        { name: "Player 4", ign: "ArrayBust", role: "player" },
        { name: "Player 5", ign: "PrintError", role: "player" },
        { name: "Sub Player", ign: "StackSub", role: "sub" }
      ], status: "confirmed", createdAt: "2025-03-21T09:00:00Z" },
      { id: 4, name: "Runtime Error", section: "BSIT 1A", members: [
        { name: "Player 1", ign: "CrashCode", role: "captain" },
        { name: "Player 2", ign: "ExceptionX", role: "player" },
        { name: "Player 3", ign: "ErrorLog99", role: "player" },
        { name: "Player 4", ign: "BugSquash", role: "player" },
        { name: "Player 5", ign: "Debug_Me", role: "player" },
        { name: "Sub Player", ign: "RTSub", role: "sub" }
      ], status: "confirmed", createdAt: "2025-03-21T10:00:00Z" },
      { id: 5, name: "Git Commit", section: "BSCS 2A", members: [
        { name: "Player 1", ign: "PushForce", role: "captain" },
        { name: "Player 2", ign: "MergeConflict", role: "player" },
        { name: "Player 3", ign: "BranchOut", role: "player" },
        { name: "Player 4", ign: "RebaseKing", role: "player" },
        { name: "Player 5", ign: "GitGud99", role: "player" },
        { name: "Sub Player", ign: "CommitSub", role: "sub" }
      ], status: "confirmed", createdAt: "2025-03-22T08:00:00Z" },
      { id: 6, name: "404 Not Found", section: "BSIT 3B", members: [
        { name: "Player 1", ign: "LostRoute", role: "captain" },
        { name: "Player 2", ign: "PageMissing", role: "player" },
        { name: "Player 3", ign: "EndpointX", role: "player" },
        { name: "Player 4", ign: "NullPath", role: "player" },
        { name: "Player 5", ign: "ServerDown", role: "player" },
        { name: "Sub Player", ign: "404Sub", role: "sub" }
      ], status: "confirmed", createdAt: "2025-03-22T09:00:00Z" }
    ],
    matches: [
      { id: 1, day: 1, date: "2025-04-03", time: "01:00 PM", team1Id: 1, team2Id: 2, score1: 1, score2: 0, status: "done" },
      { id: 2, day: 1, date: "2025-04-03", time: "02:30 PM", team1Id: 3, team2Id: 4, score1: 1, score2: 0, status: "done" },
      { id: 3, day: 1, date: "2025-04-03", time: "04:00 PM", team1Id: 5, team2Id: 6, score1: 0, score2: 1, status: "done" },
      { id: 4, day: 1, date: "2025-04-03", time: "05:30 PM", team1Id: 1, team2Id: 3, score1: 1, score2: 0, status: "done" },
      { id: 5, day: 2, date: "2025-04-04", time: "01:00 PM", team1Id: 1, team2Id: 2, score1: null, score2: null, status: "upcoming" },
      { id: 6, day: 2, date: "2025-04-04", time: "02:30 PM", team1Id: 4, team2Id: 5, score1: null, score2: null, status: "upcoming" },
      { id: 7, day: 2, date: "2025-04-04", time: "04:00 PM", team1Id: 3, team2Id: 6, score1: null, score2: null, status: "upcoming" },
      { id: 8, day: 2, date: "2025-04-04", time: "05:30 PM", team1Id: 2, team2Id: 5, score1: null, score2: null, status: "upcoming" },
      { id: 9, day: 3, date: "2025-04-05", time: "01:00 PM", team1Id: null, team2Id: null, score1: null, score2: null, status: "tbd" },
      { id: 10, day: 3, date: "2025-04-05", time: "02:30 PM", team1Id: null, team2Id: null, score1: null, score2: null, status: "tbd" },
      { id: 11, day: 3, date: "2025-04-05", time: "04:00 PM", team1Id: null, team2Id: null, score1: null, score2: null, status: "tbd" },
      { id: 12, day: 3, date: "2025-04-05", time: "05:30 PM", team1Id: null, team2Id: null, score1: null, score2: null, status: "tbd" }
    ],
    settings: {
      format: "single",
      seasonName: "2025 Championship",
      adminPassword: "admin",
      nextId: { teams: 7, matches: 13 },
      bracketData: {}
    }
  };
}

module.exports = { getDefaultData };
