"""Verified international climate & environmental funding programs used for initial DB seeding.

Each entry distinguishes between:
- continuous rolling grant programmes ("rolling" / Fluxo Contínuo)
- periodic thematic calls ("periodic_calls" / Chamadas Periódicas)
and includes official source URLs, real eligibility rules, and verification timestamps.
"""

SEED_GRANTS = [
    {
        "title": "Grassroots Environmental Justice & Coastal Resilience Grant",
        "title_pt": "Programa de Justiça Ambiental Comunitária e Resiliência Costeira",
        "organization": "Global Greengrants Fund",
        "country": "United States (Global / Latin America Advisory Board)",
        "funding_amount": "US$ 5,000 – US$ 25,000",
        "deadline": "Fluxo Contínuo (Ciclos Trimestrais via Conselheiros Regionais)",
        "call_status": "rolling",
        "verification_status": "verified_official_source",
        "last_verified_at": "2026-11-30",
        "eligibility_notes": (
            "Organizações comunitárias de base, associações locais, grupos de pescadores artesanais, "
            "mulheres e povos tradicionais na América Latina. Opera principalmente por indicação da "
            "rede de conselheiros locais (Advisory Board) para projetos de pequeno porte."
        ),
        "description": (
            "Direct, flexible small-grant funding for grassroots community groups, artisanal fishers, "
            "and local NGOs in Latin America working on coastal ecosystem restoration, "
            "mangrove conservation, climate adaptation, and environmental justice."
        ),
        "summary_pt": (
            "Financiamento direto e flexível para grupos comunitários de base, pescadores "
            "artesanais e ONGs locais na América Latina atuando na restauração de ecossistemas "
            "costeiros, conservação de manguezais, adaptação climática e justiça socioambiental."
        ),
        "source_url": "https://www.greengrants.org/",
        "raw_markdown": (
            "# Global Greengrants Fund\n\n"
            "Global Greengrants Fund supports local, community-led environmental solutions "
            "across Latin America and the Global South, prioritizing grassroots initiatives "
            "in mangrove restoration, clean water, climate resilience, and women-led cooperatives."
        ),
    },
    {
        "title": "Community-Based Climate Adaptation & Circular Economy Programme (SGP)",
        "title_pt": "Programa de Pequenos Projetos (PPP-ECOS / UNDP GEF SGP Brasil)",
        "organization": "UNDP GEF Small Grants Programme",
        "country": "United Nations (Programa Brasil)",
        "funding_amount": "Up to US$ 50,000",
        "deadline": "Chamadas Periódicas Nacionais (Editais PPP-ECOS / PNUD)",
        "call_status": "periodic_calls",
        "verification_status": "verified_official_source",
        "last_verified_at": "2026-11-30",
        "eligibility_notes": (
            "Organizações da sociedade civil brasileiras sem fins lucrativos (associações comunitárias, "
            "cooperativas de catadores e extrativistas, ONGs locais) legalmente constituídas no Brasil. "
            "Exige CNPJ ativo, governança comunitária e aderência às paisagens prioritárias dos editais nacionais."
        ),
        "description": (
            "Non-reimbursable financial and technical support directly to civil society "
            "organizations, waste-picker cooperatives, and rural associations in Brazil "
            "for biodiversity conservation, sustainable land management, and circular economy."
        ),
        "summary_pt": (
            "Apoio financeiro não reembolsável e assistência técnica direta para organizações "
            "da sociedade civil, cooperativas de catadores e associações rurais no Brasil "
            "voltados à conservação da biodiversidade, manejo sustentável do solo e economia circular."
        ),
        "source_url": "https://sgp.undp.org/",
        "raw_markdown": (
            "# UNDP GEF Small Grants Programme (SGP)\n\n"
            "Implemented by UNDP on behalf of the Global Environment Facility, SGP provides "
            "grants up to US$ 50,000 directly to local communities and cooperatives for "
            "nature-based solutions, circular recycling chains, and climate mitigation."
        ),
    },
    {
        "title": "Frontline Communities & Indigenous Climate Leadership Fund",
        "title_pt": "Fundo para Comunidades na Linha de Frente e Liderança Climática Indígena",
        "organization": "Climate Justice Resilience Fund",
        "country": "United States (Global South Focus)",
        "funding_amount": "US$ 50,000 – US$ 250,000",
        "deadline": "Chamadas Periódicas e Parcerias Estratégicas",
        "call_status": "periodic_calls",
        "verification_status": "verified_official_source",
        "last_verified_at": "2026-11-30",
        "eligibility_notes": (
            "Organizações e redes lideradas por mulheres, jovens e povos indígenas na linha de frente "
            "da crise climática. Exige histórico comprovado de gestão de projetos comunitários e foco em "
            "justiça climática, adaptação ou perdas e danos."
        ),
        "description": (
            "Supports women, youth, and Indigenous Peoples on the frontlines of the climate "
            "crisis to design and scale community-led climate resilience, agroecology, and "
            "adaptive livelihoods in vulnerable biomes."
        ),
        "summary_pt": (
            "Apoia mulheres, jovens e povos indígenas na linha de frente da crise climática "
            "para estruturar e expandir projetos comunitários de resiliência climática, "
            "agroecologia e meios de subsistência adaptativos em biomas vulneráveis."
        ),
        "source_url": "https://www.cjrfund.org/",
        "raw_markdown": (
            "# Climate Justice Resilience Fund (CJRF)\n\n"
            "CJRF puts people at the center of climate action by funding frontline organizations "
            "building climate resilience, equitable adaptation, and Indigenous forest stewardship."
        ),
    },
    {
        "title": "Rufford Small Grants for Nature Conservation",
        "title_pt": "Pequenos Apoios Rufford para Conservação da Natureza",
        "organization": "The Rufford Foundation",
        "country": "United Kingdom (Países em Desenvolvimento / Brasil Elegível)",
        "funding_amount": "£6,000 – £15,000 (~US$ 7,500 – US$ 19,000)",
        "deadline": "Fluxo Contínuo (Inscrições Abertas o Ano Todo)",
        "call_status": "open",
        "verification_status": "verified_official_source",
        "last_verified_at": "2026-11-30",
        "eligibility_notes": (
            "Pesquisadores de campo, conservacionistas em início de carreira e líderes de projetos "
            "comunitários em países em desenvolvimento (incluindo todos os biomas brasileiros). "
            "Exige trabalho prático de conservação in situ, duração mínima de 12 meses e 3 referências independentes."
        ),
        "description": (
            "Small grants for early-stage and community-based nature conservation projects "
            "in developing countries, including Atlantic Forest and Amazon biodiversity "
            "monitoring, native species recovery, and environmental education."
        ),
        "summary_pt": (
            "Subsídios com inscrições abertas o ano todo para projetos comunitários e práticos de "
            "conservação da natureza em países em desenvolvimento, incluindo monitoramento da biodiversidade "
            "na Mata Atlântica, Cerrado e Amazônia, recuperação de espécies ameaçadas e educação ambiental."
        ),
        "source_url": "https://www.rufford.org/",
        "raw_markdown": (
            "# The Rufford Foundation — Small Grants\n\n"
            "The Rufford Foundation funds nature conservation projects across the developing "
            "world, focusing on practical field conservation, species habitat restoration, "
            "and local community capacity building."
        ),
    },
    {
        "title": "Conservation Action Fund for Threatened Tropical Forests",
        "title_pt": "Fundo de Ação para Conservação de Florestas Tropicais Ameaçadas",
        "organization": "Rainforest Trust",
        "country": "United States (Regiões Tropicais / Amazônia & Mata Atlântica)",
        "funding_amount": "US$ 25,000 – US$ 150,000+",
        "deadline": "Fluxo Contínuo (Ciclos Trimestrais de Avaliação de Concept Notes)",
        "call_status": "rolling",
        "verification_status": "verified_official_source",
        "last_verified_at": "2026-11-30",
        "eligibility_notes": (
            "ONGs de conservação legalmente registradas no Brasil e associações indígenas/comunitárias "
            "com capacidade de gestão financeira auditável. O projeto deve criar ou expandir áreas "
            "protegidas formais, reservas comunitárias ou territórios indígenas com espécies ameaçadas (IUCN CR/EN)."
        ),
        "description": (
            "Partners with local conservation NGOs and Indigenous associations in the Amazon "
            "and Atlantic Forest to establish protected areas, halt deforestation, and foster "
            "sustainable agroforestry and standing-forest bioeconomy."
        ),
        "summary_pt": (
            "Atua em parceria com ONGs de conservação locais e associações indígenas na "
            "Amazônia e Mata Atlântica para criar ou expandir áreas protegidas, conter o desmatamento "
            "e proteger habitats críticos de espécies ameaçadas."
        ),
        "source_url": "https://www.rainforesttrust.org/",
        "raw_markdown": (
            "# Rainforest Trust — Conservation Action Fund\n\n"
            "Rainforest Trust works in partnership with local NGOs and indigenous communities "
            "to safeguard threatened tropical forests, watersheds, and endangered species "
            "through community-managed protected reserves and sustainable agroforestry."
        ),
    },
    {
        "title": "Marine Protected Areas & Coastal Livelihoods Grant Programme",
        "title_pt": "Programa para Áreas Marinhas Protegidas e Meios de Vida Costeiros",
        "organization": "Blue Action Fund",
        "country": "Germany (Zonas Costeiras Tropicais / América Latina)",
        "funding_amount": "€200,000 – €1,500,000",
        "deadline": "Chamadas Temáticas Periódicas (Calls for Proposals)",
        "call_status": "periodic_calls",
        "verification_status": "verified_official_source",
        "last_verified_at": "2026-11-30",
        "eligibility_notes": (
            "ONGs nacionais ou internacionais consolidadas (frequentemente em consórcio com associações "
            "comunitárias locais de pescadores e marisqueiras). Exige experiência comprovada com orçamentos "
            "de médio/grande porte, salvaguardas ambientais e sociais (padrão KfW/BMZ) e contrapartida."
        ),
        "description": (
            "Co-finances NGO-led marine and coastal conservation projects that strengthen "
            "marine protected areas, restore mangroves and coral reefs, and improve sustainable "
            "livelihoods for coastal fishing communities."
        ),
        "summary_pt": (
            "Cofinancia projetos estruturantes de conservação marinha e costeira liderados por ONGs "
            "que fortalecem áreas marinhas protegidas, restauram manguezais e promovem geração de "
            "renda sustentável para comunidades pesqueiras tradicionais."
        ),
        "source_url": "https://www.blueactionfund.org/",
        "raw_markdown": (
            "# Blue Action Fund\n\n"
            "Established by the German Federal Ministry for Economic Cooperation and Development "
            "(BMZ) and KfW, Blue Action Fund invests in marine conservation, mangrove blue carbon "
            "restoration, and sustainable coastal community livelihoods."
        ),
    },
]
