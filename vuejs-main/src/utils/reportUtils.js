// reportUtils.js - Only incident analysis (water analysis now handled by backend)

export const getIncidentSeverity = report => {
    const severityMap = {
      'disease': 85,
      'mortality': 90,
      'equipment failure': 70,
      'water contamination': 80,
      'algae bloom': 75,
      'predator': 60,
      'feeding issue': 50,
      'other': 40
    }
    const reason = report.reason?.toLowerCase() || ''
    for (const [key, value] of Object.entries(severityMap)) {
      if (reason.includes(key)) return value
    }
    return 45
  }
  
  export const getIncidentRecommendations = report => {
    const reason = report.reason?.toLowerCase() || ''
    
    if (reason.includes('disease') || reason.includes('mortality')) {
      return [
        'Isolate affected fish immediately to prevent spread',
        'Test water quality parameters (ammonia, nitrite, nitrate)',
        'Consult with aquatic veterinarian for diagnosis',
        'Consider antibiotic treatment if bacterial infection suspected',
        'Increase water exchange rate by 20-30%',
        'Monitor remaining stock closely for next 7-14 days'
      ]
    }
    
    if (reason.includes('equipment')) {
      return [
        'Immediately repair or replace faulty equipment',
        'Check backup systems and ensure they are operational',
        'Implement temporary manual monitoring if needed',
        'Schedule preventive maintenance for all critical equipment'
      ]
    }
    
    if (reason.includes('water') || reason.includes('contamination')) {
      return [
        'Perform immediate water quality testing',
        'Increase aeration and water circulation',
        'Perform 25-50% water exchange',
        'Identify and eliminate contamination source',
        'Monitor fish behavior and feeding response'
      ]
    }
    
    if (reason.includes('predator')) {
      return [
        'Install or repair netting/barriers around pond',
        'Increase surveillance and monitoring',
        'Consider using deterrents (scarecrows, reflective tape)',
        'Check for entry points and secure perimeter'
      ]
    }
    
    return [
      'Document all observations and findings',
      'Monitor pond conditions closely for next 48 hours',
      'Test water parameters to rule out environmental stress',
      'Consult with aquaculture specialist if issues persist'
    ]
  }