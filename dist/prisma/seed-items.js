"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const client_1 = require("@prisma/client");
const adapter_pg_1 = require("@prisma/adapter-pg");
const pg_1 = __importDefault(require("pg"));
const pool = new pg_1.default.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new adapter_pg_1.PrismaPg(pool);
const prisma = new client_1.PrismaClient({ adapter });
const materialsData = [
    {
        name: 'بندورة',
        children: ['ايراني', 'قونية'],
    },
    {
        name: 'فليفلة',
        children: ['معمل', 'سوزما', 'حدة', 'حلوة'],
    },
    {
        name: 'تمر',
        children: [],
    },
    {
        name: 'رمان',
        children: [],
    },
    {
        name: 'قطر',
        children: [],
    },
    {
        name: 'مربيات',
        children: ['مشمش'],
    },
    {
        name: 'حافظة',
        children: [
            'اسبرتام',
            'بنزوات',
            'حمض_ليمون',
            'صوربات',
            'صوص',
            'فيتامين c',
            'مجانس',
            'محلي',
            'ملح',
            'كرميل صبغة',
            'أصنص حار',
        ],
    },
    {
        name: 'بيليت',
        children: [],
    },
    {
        name: 'شطة',
        children: ['حدة', 'حلوة'],
    },
    {
        name: 'خيار_مخلل',
        children: [],
    },
    {
        name: 'فليفلة_مخلل',
        children: [],
    },
];
const suppliesData = [
    {
        name: 'اتكيت',
        children: [],
    },
    {
        name: 'كرتون',
        children: [],
    },
    {
        name: 'طبليات',
        children: [],
    },
    {
        name: 'عبوات',
        children: [
            {
                name: 'برميل_حديد_عادي',
                children: ['120', '160', '220'],
            },
            {
                name: 'برميل_حديد_اسبتك',
                children: ['120', '160', '220'],
            },
            {
                name: 'برميل_بلاستيك_عادي',
                children: ['120', '160', '220'],
            },
            {
                name: 'برميل_بلاستيك_اسبتك',
                children: ['120', '160', '220'],
            },
            {
                name: 'سطل_بلاستيك',
                children: [
                    'مدور 5 ك',
                    'مدور 10 ك',
                    'مدور 18 ك',
                    'مدور 20 ك',
                    'مربع 5 ك',
                    'مربع 10 ك',
                    'مربع 20 ك',
                ],
            },
            {
                name: 'مطربان_بلاستيك',
                children: ['1', '2', '3', '4', '5'],
            },
            {
                name: 'مطربان_بلور',
                children: ['580 cc', '660 cc', '750 cc', '1', '2'],
            },
            {
                name: 'مطربان_جامبت',
                children: ['1', '2', '3', '4', '5', '1.5'],
            },
            {
                name: 'قنينة_بلاستيك',
                children: [
                    '0.5',
                    '0.6',
                    '0.7',
                    '0.8',
                    '0.9',
                    '1',
                    '1.1',
                    '1.2',
                    '1.3',
                    '1.4',
                    '1.5',
                    '1.6',
                    '1.7',
                    '1.8',
                    '2',
                    '3',
                ],
            },
            {
                name: 'تنك',
                children: [
                    '0.5',
                    '0.6',
                    '0.7',
                    '0.8',
                    '0.9',
                    '1',
                    '1.1',
                    '1.2',
                    '1.3',
                    '1.4',
                    '1.5',
                    '1.6',
                    '1.7',
                    '1.8',
                    '2',
                    '4.3',
                ],
            },
        ],
    },
    {
        name: 'اغطية',
        children: [
            {
                name: 'غطاء_سطل_بلاستيك',
                children: [
                    'مدور 5 ك',
                    'مدور 10 ك',
                    'مدور 18 ك',
                    'مدور 20 ك',
                    'مربع 5 ك',
                    'مربع 10 ك',
                    'مربع 20 ك',
                ],
            },
            {
                name: 'غطاء_مطربان_بلور',
                children: ['580 cc', '660 cc', '750 cc', '1', '2'],
            },
            {
                name: 'غطاء_مطربان_بلاستيك',
                children: ['1', '2', '3', '4', '5'],
            },
            {
                name: 'غطاء_قنينة_بلاستيك',
                children: [
                    '0.5',
                    '0.6',
                    '0.7',
                    '0.8',
                    '0.9',
                    '1',
                    '1.1',
                    '1.2',
                    '1.3',
                    '1.4',
                    '1.5',
                    '1.6',
                    '1.7',
                    '1.8',
                    '1.9',
                    '2',
                ],
            },
            {
                name: 'غطاء_تنك',
                children: [
                    '0.5',
                    '0.6',
                    '0.7',
                    '0.8',
                    '0.9',
                    '1',
                    '1.1',
                    '1.2',
                    '1.3',
                    '1.4',
                    '1.5',
                    '1.6',
                    '1.7',
                    '1.8',
                    '1.9',
                    '2',
                ],
            },
        ],
    },
    {
        name: 'متفرقات',
        children: [
            {
                name: 'ستريتش',
                children: ['لاصق'],
            },
        ],
    },
];
async function seedItems() {
    console.log('🌱 Seeding items...');
    await prisma.item.deleteMany({});
    for (const material of materialsData) {
        const parent = await prisma.item.create({
            data: {
                name: material.name,
                type: 'MATERIAL',
                isLeaf: material.children.length === 0,
            },
        });
        for (const childName of material.children) {
            await prisma.item.create({
                data: {
                    name: childName,
                    type: 'MATERIAL',
                    parentId: parent.id,
                    isLeaf: true,
                },
            });
        }
    }
    for (const supply of suppliesData) {
        const parent = await prisma.item.create({
            data: {
                name: supply.name,
                type: 'SUPPLY',
                isLeaf: supply.children.length === 0,
            },
        });
        for (const child of supply.children) {
            if (typeof child === 'string') {
                await prisma.item.create({
                    data: {
                        name: child,
                        type: 'SUPPLY',
                        parentId: parent.id,
                        isLeaf: true,
                    },
                });
            }
            else {
                const subParent = await prisma.item.create({
                    data: {
                        name: child.name,
                        type: 'SUPPLY',
                        parentId: parent.id,
                        isLeaf: child.children.length === 0,
                    },
                });
                for (const grandChild of child.children) {
                    await prisma.item.create({
                        data: {
                            name: grandChild,
                            type: 'SUPPLY',
                            parentId: subParent.id,
                            isLeaf: true,
                        },
                    });
                }
            }
        }
    }
    console.log('✅ Items seeded successfully!');
}
seedItems()
    .catch((e) => {
    console.error('❌ Error seeding items:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed-items.js.map