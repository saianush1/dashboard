from datetime import datetime

def calculate_lead_score(data):
    score = 0
    reasons = []

    if data.get("demo_requested"):
        score += 25
        reasons.append("Demo requested")

    if data.get("registration"):
        score += 15
        reasons.append("User registered")

    if data.get("enquiry"):
        score += 20
        reasons.append("Direct enquiry made")

    if data.get("price_checked"):
        score += 15
        reasons.append("Pricing reviewed")

    source = data.get("lead_source")

    if source == "event":
        score += 10
        reasons.append("Event-generated lead")
    elif source == "call":
        score += 12
        reasons.append("Inbound call lead")
    elif source == "referral":
        score += 20
        reasons.append("Referral lead")

    days_since_enquiry = int(data.get("days_since_enquiry", 30))

    if days_since_enquiry <= 2:
        score += 12
        reasons.append("Very recent interaction")
    elif days_since_enquiry > 20:
        score -= 6
        reasons.append("Lead becoming cold")

    if data.get("demo_requested") and data.get("registration"):
        score += 10
        reasons.append("Strong conversion pattern")

    score = max(0, min(score, 100))

    if score >= 80:
        action = "Immediate sales call recommended"
        priority = "HOT"
    elif score >= 50:
        action = "Follow-up within 24 hours"
        priority = "WARM"
    else:
        action = "Add to email nurturing campaign"
        priority = "COLD"

    return {
        "score": score,
        "reasons": reasons,
        "next_action": action,
        "priority": priority,
        "evaluated_at": datetime.utcnow().isoformat()
    }