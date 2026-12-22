---
icon: fas fa-info-circle
order: 4
dynamic_title: false
portfolio: true
under_construction: false
full_name: Joys K Mathew
photo: /assets/img/profile-photo.jpg
role_title: M.Sc. in Cybersecurity | SOC Analyst L1
availability: Open to Relocation Across India · 24/7 Shifts · Immediate Joiner
location: Kerala, India
email: joyskmathew@gmail.com
linkedin: https://www.linkedin.com/in/joyskmathew
github: https://github.com/joyskmathew
platforms:
  - name: KC7 Cyber
    url: https://kc7cyber.com
  - name: TryHackMe
    url: https://tryhackme.com/p/0xCyNj4X
  - name: HackTheBox
    url: https://app.hackthebox.com/profile
  - name: Codelivly
    url: https://codelivly.com/profile/0xcynj4x
  - name: SOC Simulator
    url: https://www.socsimulator.com/u/0xcynj4x
summary: >-
  Blue-team defender who enjoys untangling real-world alerts, tracing attacker
  footprints from initial lure to root cause, and turning complex investigations
  into practical write-ups and repeatable playbooks.
skills:
  - category: SIEM, EDR & SOAR
    items:
      - Splunk
      - Wazuh
      - Elastic ELK
      - Microsoft Sentinel
      - Microsoft Defender for Endpoint
      - n8n
  - category: SOC Operations & IOC Analysis
    items:
      - Alert Triage
      - Log Analysis
      - Threat Intelligence (CTI)
      - Phishing Investigation
      - VirusTotal
      - AbuseIPDB
      - URLscan.io
      - ANY.RUN
      - WHOIS
      - MXToolbox
      - Shodan
  - category: Network Analysis
    items:
      - Wireshark
      - Nmap
      - Zeek
      - tcpdump
      - Suricata
      - Snort
  - category: Cloud & OS
    items:
      - Amazon Web Services (AWS)
      - Google Cloud Platform (GCP)
      - Microsoft Azure
      - Linux (Debian, Fedora)
      - Windows
  - category: Scripting & Query Languages
    items:
      - Python
      - Bash
      - PowerShell
      - SQL
      - SPL
      - KQL
      - osquery
  - category: Frameworks & Ticketing
    items:
      - MITRE ATT&CK
      - Cyber Kill Chain
      - NIST CSF 2.0
      - NIST SP 800-61
      - CIS Controls
      - OWASP Top 10 LLM
      - ISO 27001
      - Jira
      - TheHive
projects:
  - title: Security Automation & AI-Augmented SOC Homelab
    badge_label: Write-Up
    badge_url: https://github.com/joyskmathew
    highlights:
      - >-
        Deployed Wazuh across a multi-VM homelab to collect, correlate, and
        monitor security events and alerts.
      - >-
        Built automated SOAR workflows in n8n for IP/domain reputation checks,
        WHOIS/geolocation enrichment, and file hash analysis via VirusTotal
        APIs, cutting manual enrichment time per alert from around 10 minutes to
        under 1 minute.
      - >-
        Integrated Claude AI APIs for alert explanation, risk-based
        prioritization, and sandbox report summarization, and documented
        incident response runbooks aligned to MITRE ATT&CK and NIST SP 800-61.
  - title: Network Forensics & Threat Hunting Homelab
    badge_label: Write-Up
    badge_url: https://github.com/joyskmathew
    highlights:
      - >-
        Built a network monitoring lab using Wireshark and tcpdump for packet
        capture and protocol-level traffic analysis, with Suricata for IDS
        alerting.
      - >-
        Detected and investigated simulated attacks (C2 beaconing, SMB lateral
        movement, and web application attacks), extracting IOCs and
        reconstructing full attack timelines from PCAP data.
  - title: Phishing Detection & Email Security Homelab
    badge_label: Write-Up
    badge_url: https://github.com/joyskmathew
    highlights:
      - >-
        Analyzed phishing emails end-to-end: validated SPF/DKIM/DMARC via
        MXToolbox, confirmed domain spoofing via WHOIS and passive DNS, and
        detonated malicious attachments in the ANY.RUN sandbox to classify
        malware families.
      - >-
        Wrote Splunk SPL queries correlating email, proxy, and DNS logs to
        confirm credential theft and C2 callback activity, scoping the full
        blast radius of each incident.
      - >-
        Investigated advanced email-borne attacks including Business Email
        Compromise (BEC), OAuth consent phishing, and QR-code (“quishing”)
        campaigns.
  - title: Endpoint Hardening, Detection Engineering & Automated Ticketing Homelab
    badge_label: Write-Up
    badge_url: https://github.com/joyskmathew
    highlights:
      - >-
        Hardened a 4-VM lab against CIS Benchmark controls (SSH key-only
        authentication, SMBv1 disablement, audit policy tuning), raising the
        Lynis score from 54 to 81, and deployed Wazuh with Sysmon and auditd
        telemetry.
      - >-
        Authored detection rules for Atomic Red Team simulations (brute force,
        credential dumping; MITRE T1110, T1003) and automated alert-to-Jira
        ticketing via Python REST APIs.
      - >-
        Triaged 8+ simulated incidents end-to-end (detection, analysis,
        containment, and resolution per NIST SP 800-61), documenting each as a
        reusable case study.
experience:
  - role: Cybersecurity (Usable Security) Research Assistant
    organization: CISPA
    site_url: https://cispa.de
    location: Saarland, Germany
    period: Sep 2025 - Jul 2027
    highlights:
      - >-
        Conducted security and privacy research within the RISC group,
        evaluating user agency and digital consent mechanisms across AI and
        social media platforms.
      - >-
        Analyzed quantitative and qualitative user interaction data to identify
        vulnerabilities in privacy decision-making workflows and system designs.
      - >-
        Co-designed and tested secure system prototypes enhancing data
        transparency and user control, applying privacy-by-design principles.
  - role: SOC Analyst Intern
    organization: HSC Consult
    site_url: https://hscconsult.com
    location: Remote
    period: Mar 2026 - Jun 2026
    highlights:
      - >-
        Triaged and investigated 50+ simulated security alerts (phishing,
        malware, brute force) within an enterprise SIEM environment, adhering to
        NIST SP 800-61 incident response lifecycles.
      - >-
        Analyzed IOCs including malicious IPs, domains, and file hashes using
        VirusTotal, MXToolbox, and URLscan.io to determine attack scope and
        severity.
      - >-
        Conducted log analysis and vulnerability assessments, documenting
        findings and remediation steps in structured incident reports for senior
        analyst review.
  - role: IT Support Technician
    organization: Arayaal Suedindisches Restaurant and Catering
    site_url: https://arayaal.de
    location: Saarland, Germany
    period: Aug 2024 - Oct 2025
    highlights:
      - >-
        Managed Identity and Access Management (IAM) for business systems,
        enforcing least-privilege principles for user accounts and POS
        terminals.
      - >-
        Diagnosed and resolved hardware, software, and network connectivity
        issues, ensuring high availability for critical restaurant operations.
      - >-
        Implemented endpoint security baselines and executed routine system
        patching, reducing vulnerability exposure across the local network.
      - >-
        Executed secure data backup procedures and trained staff on phishing
        awareness and safe internet practices to mitigate human-centric security
        risks.
  - role: Cybersecurity Analyst Intern
    organization: Virtually Testing Foundation
    site_url: https://vt.foundation
    location: Remote
    period: Sep 2023 - Dec 2023
    highlights:
      - >-
        Executed threat analysis and vulnerability identification workflows
        within a simulated SOC environment, investigating suspicious network
        traffic and endpoint artifacts.
      - >-
        Extracted and analyzed IOCs from malicious URLs, domains, and files
        utilizing threat intelligence platforms and malware sandboxing
        techniques.
      - >-
        Authored detailed incident investigation reports mapping attacker
        behavior to the MITRE ATT&CK framework and recommending actionable
        containment strategies.
  - role: Cybersecurity Trainer
    organization: AJCE NextGuard
    site_url: https://www.ajce.in
    location: Kerala, India
    period: Sep 2018 - Jun 2024
    highlights:
      - >-
        Partnered with the Kerala Cyber Cell to design and deliver 30+
        interactive security awareness workshops, training 1,000+ individuals on
        phishing mitigation, password hygiene, and social engineering defense.
      - >-
        Translated technical cybersecurity risks into accessible training
        materials, significantly improving the security posture and digital
        literacy of diverse community groups.
      - >-
        Promoted proactive threat reporting and safe online behaviors, aligning
        community education with core ISO 27001 security awareness initiatives.
certifications:
  - name: Microsoft Security, Compliance, and Identity Fundamentals (SC-900)
    issuer: Microsoft
    site_url: https://learn.microsoft.com
    date: Sep 2026
  - name: eLearnSecurity Junior Penetration Tester (eJPT v2)
    issuer: INE
    site_url: https://ine.com
    date: May 2023
  - name: AWS Certified Cloud Practitioner (AWS CCP)
    issuer: AWS
    site_url: https://aws.amazon.com
    date: Jan 2023
  - name: ISC2 Certified in Cybersecurity (ISC2 CC)
    issuer: ISC2
    site_url: https://www.isc2.org
    date: Nov 2022
trainings:
  - name: Google Cloud Cybersecurity Certificate
    provider: Google Cloud
    site_url: https://cloud.google.com
    date: Ongoing
  - name: LetsDefend SOC Analyst
    provider: LetsDefend
    site_url: https://letsdefend.io
    date: Mar 2026
  - name: TryHackMe SOC Level 1 & 2
    provider: TryHackMe
    site_url: https://tryhackme.com
    date: Dec 2025
  - name: Cisco CyberOps Associate
    provider: Cisco
    site_url: https://www.cisco.com
    date: Mar 2025
  - name: Certified Ethical Hacker (CEH v13) Training
    provider: EC-Council
    site_url: https://www.eccouncil.org
    date: Nov 2024
  - name: CompTIA A+, Security+, & Network+ Training
    provider: Dion Training
    site_url: https://www.diontraining.com
    date: Jul 2024
education:
  - degree: M.Sc. in Cybersecurity
    institution: Saarland University
    logo: /assets/img/edu/saarland-university.svg
    url: https://www.uni-saarland.de/en/study/programmes/master/cybersecurity.html
    location: Saarland, Germany
    period: Sep 2023 - Aug 2027
    subjects:
      - Security Core
      - Cryptography
      - Data Networks
      - Human Computer Interaction
      - IT Forensics
      - Software Engineering
      - Mobile Security
      - Ethics for Nerds
  - degree: B.Tech (Hons.) in Computer Science and Engineering
    institution: Amal Jyothi College of Engineering
    logo: /assets/img/edu/ajce.png
    url: https://www.ajce.in/cse/index.html
    location: Kerala, India
    period: Jul 2018 - Jun 2022
    subjects:
      - Data Structure
      - IT Security
      - Cryptography
      - Computer Networks
      - Computer Architecture
      - Computer Programming
      - Operating Systems
      - Database Designing
      - Computational Theory
      - Computer Algorithms
      - Software Project Management
      - Compiler Design
      - Embedded Systems
---
