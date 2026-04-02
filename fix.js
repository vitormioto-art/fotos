const fs = require('fs')

const files = [
  'src/app/page.tsx',
  'src/app/dashboard/page.tsx',
  'src/app/orders/page.tsx',
  'src/app/orders/new/page.tsx',
  'src/app/customers/page.tsx',
  'src/app/qrcode/page.tsx',
  'src/app/upload/page.tsx',
  'src/app/reports/page.tsx',
  'src/app/login/page.tsx',
  'src/app/g/[slug]/page.tsx',
  'src/app/orders/[id]/page.tsx',
]

files.forEach(f => {
  try {
    let c = fs.readFileSync(f, 'utf8')
    const lines = c.split('\n')
    const clean = lines.filter(l => l.trim() !== '```').join('\n')
    if (clean !== c) {
      fs.writeFileSync(f, clean, 'utf8')
      console.log('fixed:', f)
    }
  } catch (e) {
    console.log('skip:', f)
  }
})

console.log('done')
