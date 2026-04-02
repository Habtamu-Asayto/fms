import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import * as bcrypt from 'bcrypt';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const SALT_ROUNDS = 12;
const MODULES = [
  'users',
  'roles',
  'permissions',
  'audit',
  'geography',
  'master-data',
];
const ACTIONS = ['create', 'read', 'update', 'delete', 'manage', 'export'];

// ── 13 System Roles (from FMS Reference Manual) ───────────────────────────

const ROLE_DEFINITIONS = [
  {
    name: 'admin',
    displayName: 'System Administrator',
    description: 'Full system access',
    isSystem: true,
  },
  {
    name: 'kebele_staff',
    displayName: 'Kebele Staff',
    description: 'Kebele-level FMS operations',
    isSystem: false,
  },
  {
    name: 'woreda_staff',
    displayName: 'Woreda Staff',
    description: 'Woreda-level FMS operations',
    isSystem: false,
  },
  {
    name: 'zone_staff',
    displayName: 'Zone Staff',
    description: 'Zone-level FMS operations',
    isSystem: false,
  },
  {
    name: 'region_staff',
    displayName: 'Region Staff',
    description: 'Region-level FMS operations',
    isSystem: false,
  },
  {
    name: 'moa_member',
    displayName: 'Member of MoA',
    description: 'Ministry of Agriculture member',
    isSystem: false,
  },
  {
    name: 'partner_staff',
    displayName: 'Partner Staff',
    description: 'Partner organization staff',
    isSystem: false,
  },
  {
    name: 'pc_member',
    displayName: 'Member of PC',
    description: 'Primary cooperative member',
    isSystem: false,
  },
  {
    name: 'union_member',
    displayName: 'Union Member',
    description: 'Union member',
    isSystem: false,
  },
  {
    name: 'farmer',
    displayName: 'Farmer',
    description: 'Registered farmer',
    isSystem: false,
  },
  {
    name: 'investor',
    displayName: 'Investor',
    description: 'Agricultural investor',
    isSystem: false,
  },
  {
    name: 'transporter',
    displayName: 'Transporter',
    description: 'Fertilizer transporter',
    isSystem: false,
  },
  {
    name: 'destination_staff',
    displayName: 'Destination Staff',
    description: 'Destination warehouse staff',
    isSystem: false,
  },
];

// ── Ethiopian Geography Data ──────────────────────────────────────────────

const GEOGRAPHY = [
  {
    name: 'Oromia',
    code: 'OR',
    zones: [
      {
        name: 'East Shewa',
        code: 'OR-ES',
        woredas: [
          {
            name: 'Adama',
            code: 'OR-ES-AD',
            kebeles: [
              { name: 'Adama 01', code: 'OR-ES-AD-01' },
              { name: 'Adama 02', code: 'OR-ES-AD-02' },
            ],
          },
          {
            name: 'Lome',
            code: 'OR-ES-LM',
            kebeles: [{ name: 'Lome 01', code: 'OR-ES-LM-01' }],
          },
        ],
      },
      {
        name: 'West Shewa',
        code: 'OR-WS',
        woredas: [
          {
            name: 'Ambo',
            code: 'OR-WS-AM',
            kebeles: [
              { name: 'Ambo 01', code: 'OR-WS-AM-01' },
              { name: 'Ambo 02', code: 'OR-WS-AM-02' },
            ],
          },
        ],
      },
      {
        name: 'Arsi',
        code: 'OR-AR',
        woredas: [
          {
            name: 'Assela',
            code: 'OR-AR-AS',
            kebeles: [{ name: 'Assela 01', code: 'OR-AR-AS-01' }],
          },
          {
            name: 'Tiyo',
            code: 'OR-AR-TY',
            kebeles: [{ name: 'Tiyo 01', code: 'OR-AR-TY-01' }],
          },
        ],
      },
    ],
  },
  {
    name: 'Amhara',
    code: 'AM',
    zones: [
      {
        name: 'South Gondar',
        code: 'AM-SG',
        woredas: [
          {
            name: 'Bahir Dar Zuria',
            code: 'AM-SG-BD',
            kebeles: [
              { name: 'Bahir Dar 01', code: 'AM-SG-BD-01' },
              { name: 'Bahir Dar 02', code: 'AM-SG-BD-02' },
            ],
          },
        ],
      },
      {
        name: 'North Shewa',
        code: 'AM-NS',
        woredas: [
          {
            name: 'Debre Berhan',
            code: 'AM-NS-DB',
            kebeles: [{ name: 'Debre Berhan 01', code: 'AM-NS-DB-01' }],
          },
        ],
      },
    ],
  },
  {
    name: 'Tigray',
    code: 'TG',
    zones: [
      {
        name: 'Central Tigray',
        code: 'TG-CT',
        woredas: [
          {
            name: 'Axum',
            code: 'TG-CT-AX',
            kebeles: [{ name: 'Axum 01', code: 'TG-CT-AX-01' }],
          },
        ],
      },
    ],
  },
  {
    name: 'SNNPR',
    code: 'SN',
    zones: [
      {
        name: 'Sidama',
        code: 'SN-SD',
        woredas: [
          {
            name: 'Hawassa Zuria',
            code: 'SN-SD-HW',
            kebeles: [{ name: 'Hawassa 01', code: 'SN-SD-HW-01' }],
          },
        ],
      },
      {
        name: 'Gurage',
        code: 'SN-GR',
        woredas: [
          {
            name: 'Wolkite',
            code: 'SN-GR-WK',
            kebeles: [{ name: 'Wolkite 01', code: 'SN-GR-WK-01' }],
          },
        ],
      },
    ],
  },
  {
    name: 'Addis Ababa',
    code: 'AA',
    zones: [
      {
        name: 'Addis Ababa Central',
        code: 'AA-CT',
        woredas: [
          {
            name: 'Arada',
            code: 'AA-CT-AR',
            kebeles: [{ name: 'Arada 01', code: 'AA-CT-AR-01' }],
          },
          {
            name: 'Bole',
            code: 'AA-CT-BL',
            kebeles: [{ name: 'Bole 01', code: 'AA-CT-BL-01' }],
          },
        ],
      },
    ],
  },
];

// ── Master Data ───────────────────────────────────────────────────────────

const FERTILIZER_TYPES = [
  { name: 'Urea', code: 'UREA', description: '46% Nitrogen fertilizer' },
  { name: 'DAP', code: 'DAP', description: 'Di-Ammonium Phosphate (18-46-0)' },
  {
    name: 'NPS',
    code: 'NPS',
    description: 'Nitrogen, Phosphorus, Sulfur blend',
  },
  {
    name: 'NPSB',
    code: 'NPSB',
    description: 'Nitrogen, Phosphorus, Sulfur, Boron blend',
  },
  { name: 'NPSBZn', code: 'NPSBZN', description: 'NPS with Boron and Zinc' },
  { name: 'KCl', code: 'KCL', description: 'Potassium Chloride (Potash)' },
  {
    name: 'Organic Compost',
    code: 'ORG',
    description: 'Locally produced organic fertilizer',
  },
];

const CROP_CATEGORIES_WITH_TYPES = [
  {
    name: 'Cereals',
    code: 'CER',
    description: 'Cereal crops',
    types: [
      { name: 'Tef', code: 'TEF' },
      { name: 'Wheat', code: 'WHT' },
      { name: 'Barley', code: 'BRL' },
      { name: 'Maize', code: 'MZE' },
      { name: 'Sorghum', code: 'SRG' },
      { name: 'Rice', code: 'RCE' },
      { name: 'Finger Millet', code: 'FML' },
    ],
  },
  {
    name: 'Pulses',
    code: 'PLS',
    description: 'Pulse/legume crops',
    types: [
      { name: 'Chickpea', code: 'CKP' },
      { name: 'Lentil', code: 'LNT' },
      { name: 'Fava Bean', code: 'FVB' },
      { name: 'Field Pea', code: 'FPE' },
      { name: 'Haricot Bean', code: 'HCB' },
    ],
  },
  {
    name: 'Oil Seeds',
    code: 'OIL',
    description: 'Oil crops',
    types: [
      { name: 'Sesame', code: 'SES' },
      { name: 'Niger Seed (Noug)', code: 'NGS' },
      { name: 'Linseed', code: 'LNS' },
      { name: 'Sunflower', code: 'SNF' },
    ],
  },
  {
    name: 'Vegetables',
    code: 'VEG',
    description: 'Vegetable crops',
    types: [
      { name: 'Tomato', code: 'TMT' },
      { name: 'Onion', code: 'ONI' },
      { name: 'Potato', code: 'POT' },
      { name: 'Cabbage', code: 'CBG' },
    ],
  },
  {
    name: 'Cash Crops',
    code: 'CSH',
    description: 'Commercial cash crops',
    types: [
      { name: 'Coffee', code: 'COF' },
      { name: 'Sugarcane', code: 'SGC' },
      { name: 'Chat (Khat)', code: 'CHT' },
      { name: 'Cotton', code: 'CTN' },
    ],
  },
  {
    name: 'Spices',
    code: 'SPC',
    description: 'Spice crops',
    types: [
      { name: 'Fenugreek', code: 'FNG' },
      { name: 'Coriander', code: 'CRD' },
      { name: 'Turmeric', code: 'TMR' },
    ],
  },
];

const SEASONS = [
  {
    name: 'Meher',
    code: 'MHR',
    description: 'Main rainy season (June-September)',
  },
  {
    name: 'Belg',
    code: 'BLG',
    description: 'Short rainy season (February-May)',
  },
  {
    name: 'Irrigation',
    code: 'IRR',
    description: 'Dry season irrigation farming',
  },
];

const BUDGET_YEARS = [
  {
    name: '2016 EC',
    code: '2016EC',
    startDate: new Date('2023-09-12'),
    endDate: new Date('2024-09-10'),
    isCurrent: false,
  },
  {
    name: '2017 EC',
    code: '2017EC',
    startDate: new Date('2024-09-11'),
    endDate: new Date('2025-09-10'),
    isCurrent: true,
  },
  {
    name: '2018 EC',
    code: '2018EC',
    startDate: new Date('2025-09-11'),
    endDate: new Date('2026-09-10'),
    isCurrent: false,
  },
];

async function main() {
  console.log('🌱 Seeding FMS database...');

  // ──── Permissions ────
  const permissions: any[] = [];
  for (const module of MODULES) {
    for (const action of ACTIONS) {
      const name = `${module}:${action}`;
      const displayName = `${action.charAt(0).toUpperCase() + action.slice(1)} ${module.charAt(0).toUpperCase() + module.slice(1)}`;
      const permission = await prisma.permission.upsert({
        where: { name },
        update: {},
        create: {
          name,
          displayName,
          description: `Permission to ${action} ${module}`,
          module,
          action,
          isActive: true,
        },
      });
      permissions.push(permission);
    }
  }
  console.log(`  ✅ ${permissions.length} permissions created`);

  // ──── Roles ────
  const roles: Record<string, any> = {};

  // Keep super_admin
  roles['super_admin'] = await prisma.role.upsert({
    where: { name: 'super_admin' },
    update: {},
    create: {
      name: 'super_admin',
      displayName: 'Super Administrator',
      description: 'Full system access with all permissions',
      isSystem: true,
      isActive: true,
    },
  });

  // Create all 13 roles
  for (const rd of ROLE_DEFINITIONS) {
    roles[rd.name] = await prisma.role.upsert({
      where: { name: rd.name },
      update: {},
      create: {
        name: rd.name,
        displayName: rd.displayName,
        description: rd.description,
        isSystem: rd.isSystem,
        isActive: true,
      },
    });
  }
  console.log(`  ✅ ${Object.keys(roles).length} roles created`);

  // ──── Role-Permission Assignments ────
  // Super Admin: all permissions
  for (const perm of permissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: roles['super_admin'].id,
          permissionId: perm.id,
        },
      },
      update: {},
      create: { roleId: roles['super_admin'].id, permissionId: perm.id },
    });
  }

  // Admin: all except permission management
  const adminPerms = permissions.filter(
    (p) => p.module !== 'permissions' || p.action === 'read',
  );
  for (const perm of adminPerms) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: roles['admin'].id,
          permissionId: perm.id,
        },
      },
      update: {},
      create: { roleId: roles['admin'].id, permissionId: perm.id },
    });
  }

  // Region/Zone/Woreda/Kebele staff: geography + master-data read + users read
  const staffRoles = [
    'region_staff',
    'zone_staff',
    'woreda_staff',
    'kebele_staff',
  ];
  const staffPerms = permissions.filter(
    (p) =>
      ['geography', 'master-data'].includes(p.module) ||
      (p.module === 'users' && ['read'].includes(p.action)),
  );
  for (const roleName of staffRoles) {
    for (const perm of staffPerms) {
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: roles[roleName].id,
            permissionId: perm.id,
          },
        },
        update: {},
        create: { roleId: roles[roleName].id, permissionId: perm.id },
      });
    }
  }

  // MoA member: read all
  const readPerms = permissions.filter((p) => p.action === 'read');
  for (const perm of readPerms) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: roles['moa_member'].id,
          permissionId: perm.id,
        },
      },
      update: {},
      create: { roleId: roles['moa_member'].id, permissionId: perm.id },
    });
  }

  // Other roles: master-data read + geography read
  const basicRoles = [
    'partner_staff',
    'pc_member',
    'union_member',
    'farmer',
    'investor',
    'transporter',
    'destination_staff',
  ];
  const basicPerms = permissions.filter(
    (p) =>
      ['geography', 'master-data'].includes(p.module) && p.action === 'read',
  );
  for (const roleName of basicRoles) {
    for (const perm of basicPerms) {
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: roles[roleName].id,
            permissionId: perm.id,
          },
        },
        update: {},
        create: { roleId: roles[roleName].id, permissionId: perm.id },
      });
    }
  }

  console.log('  ✅ Role-Permission assignments completed');

  // ──── Seed Users ────
  const adminPassword = await bcrypt.hash('Admin@123456', SALT_ROUNDS);
  const superAdmin = await prisma.user.upsert({
    where: { email: 'admin@fms.gov.et' },
    update: {},
    create: {
      email: 'admin@fms.gov.et',
      username: 'superadmin',
      mobileNumber: '+251911000001',
      password: adminPassword,
      firstName: 'System',
      lastName: 'Administrator',
      phone: '+251911000001',
      isActive: true,
    },
  });

  await prisma.userRole.upsert({
    where: {
      userId_roleId: { userId: superAdmin.id, roleId: roles['super_admin'].id },
    },
    update: {},
    create: { userId: superAdmin.id, roleId: roles['super_admin'].id },
  });

  const demoPassword = await bcrypt.hash('User@123456', SALT_ROUNDS);
  const demoUser = await prisma.user.upsert({
    where: { email: 'demo@fms.gov.et' },
    update: {},
    create: {
      email: 'demo@fms.gov.et',
      username: 'demouser',
      mobileNumber: '+251911000002',
      password: demoPassword,
      firstName: 'Demo',
      lastName: 'User',
      isActive: true,
    },
  });

  await prisma.userRole.upsert({
    where: {
      userId_roleId: { userId: demoUser.id, roleId: roles['kebele_staff'].id },
    },
    update: {},
    create: { userId: demoUser.id, roleId: roles['kebele_staff'].id },
  });

  console.log(
    '  ✅ Users created: admin@fms.gov.et (Super Admin), demo@fms.gov.et (Kebele Staff)',
  );

  // ──── Geography ────
  for (const regionData of GEOGRAPHY) {
    const region = await prisma.region.upsert({
      where: { code: regionData.code },
      update: {},
      create: { name: regionData.name, code: regionData.code },
    });

    for (const zoneData of regionData.zones) {
      const zone = await prisma.zone.upsert({
        where: { code: zoneData.code },
        update: {},
        create: {
          name: zoneData.name,
          code: zoneData.code,
          regionId: region.id,
        },
      });

      for (const woredaData of zoneData.woredas) {
        const woreda = await prisma.woreda.upsert({
          where: { code: woredaData.code },
          update: {},
          create: {
            name: woredaData.name,
            code: woredaData.code,
            zoneId: zone.id,
          },
        });

        for (const kebeleData of woredaData.kebeles) {
          await prisma.kebele.upsert({
            where: { code: kebeleData.code },
            update: {},
            create: {
              name: kebeleData.name,
              code: kebeleData.code,
              woredaId: woreda.id,
            },
          });
        }
      }
    }
  }
  console.log(
    '  ✅ Geography hierarchy seeded (5 regions, zones, woredas, kebeles)',
  );

  // ──── Fertilizer Types ────
  for (const ft of FERTILIZER_TYPES) {
    await prisma.fertilizerType.upsert({
      where: { code: ft.code },
      update: {},
      create: { name: ft.name, code: ft.code, description: ft.description },
    });
  }
  console.log(`  ✅ ${FERTILIZER_TYPES.length} fertilizer types seeded`);

  // ──── Crop Categories & Types ────
  for (const cat of CROP_CATEGORIES_WITH_TYPES) {
    const category = await prisma.cropCategory.upsert({
      where: { code: cat.code },
      update: {},
      create: { name: cat.name, code: cat.code, description: cat.description },
    });

    for (const t of cat.types) {
      await prisma.cropType.upsert({
        where: { code: t.code },
        update: {},
        create: { name: t.name, code: t.code, categoryId: category.id },
      });
    }
  }
  console.log(
    `  ✅ ${CROP_CATEGORIES_WITH_TYPES.length} crop categories with types seeded`,
  );

  // ──── Seasons ────
  for (const s of SEASONS) {
    await prisma.season.upsert({
      where: { code: s.code },
      update: {},
      create: { name: s.name, code: s.code, description: s.description },
    });
  }
  console.log(`  ✅ ${SEASONS.length} seasons seeded`);

  // ──── Budget Years ────
  for (const by of BUDGET_YEARS) {
    await prisma.budgetYear.upsert({
      where: { code: by.code },
      update: {},
      create: {
        name: by.name,
        code: by.code,
        startDate: by.startDate,
        endDate: by.endDate,
        isCurrent: by.isCurrent,
      },
    });
  }
  console.log(`  ✅ ${BUDGET_YEARS.length} budget years seeded`);

  // ──── Sample Unions, Destinations, Cooperatives (in first woreda) ────
  const firstWoreda = await prisma.woreda.findFirst({
    where: { code: 'OR-ES-AD' },
  });
  const firstKebele = await prisma.kebele.findFirst({
    where: { code: 'OR-ES-AD-01' },
  });

  if (firstWoreda) {
    const union = await prisma.fmsUnion.upsert({
      where: { code: 'UNI-ADAMA' },
      update: {},
      create: {
        name: 'Adama Farmers Union',
        code: 'UNI-ADAMA',
        woredaId: firstWoreda.id,
        description: 'Farmers union in Adama woreda',
      },
    });

    await prisma.destination.upsert({
      where: { code: 'DST-ADAMA' },
      update: {},
      create: {
        name: 'Adama Warehouse',
        code: 'DST-ADAMA',
        woredaId: firstWoreda.id,
        description: 'Main warehouse in Adama',
      },
    });

    if (firstKebele) {
      await prisma.primaryCooperative.upsert({
        where: { code: 'PC-ADAMA-01' },
        update: {},
        create: {
          name: 'Adama 01 Primary Cooperative',
          code: 'PC-ADAMA-01',
          unionId: union.id,
          kebeleId: firstKebele.id,
        },
      });
    }
    console.log('  ✅ Sample unions, destinations, cooperatives seeded');
  }

  console.log('🎉 FMS seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
