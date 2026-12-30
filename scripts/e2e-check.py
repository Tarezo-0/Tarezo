import os,json
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
assert os.environ.get('MANUS_WEBDEV_TEST_ACTIVE')=='1','Isolated environment required'
base=os.environ['MANUS_WEBDEV_TEST_BASE_URL']
token_prefix='/tmp/tarezo-e2e-'+str(urlparse(os.environ['DATABASE_URL']).port)+'-'
owner_file=Path(token_prefix+'tarezo-e2e-owner.token')
outsider_file=Path(token_prefix+'tarezo-e2e-outsider.token')
owner=owner_file.read_text();owner_file.unlink()
outsider=outsider_file.read_text();outsider_file.unlink()
out=Path('/home/ubuntu/tarezo/docs/previews');out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 context=browser.new_context(viewport={'width':1440,'height':1100},extra_http_headers={'Authorization':'Bearer '+owner},accept_downloads=True)
 page=context.new_page()
 page.set_default_timeout(15000)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(base,wait_until='networkidle')
 page.get_by_role('heading',name='أفكارك تعمل. وأنت تقود.').wait_for(timeout=20000)
 page.screenshot(path=str(out/'Tarezo-dashboard.png'),full_page=True)
 print('Dashboard and owner authentication: passed')
 page.get_by_role('link',name='المشاريع',exact=True).click()
 page.get_by_role('button',name='مشروع جديد',exact=True).click()
 page.get_by_placeholder('اسم واضح لفكرتك…').fill('مشروع اختبار معزول')
 page.get_by_placeholder('الفكرة، الجمهور، والهدف…').fill('هذا مشروع اختبار في قاعدة مؤقتة لا يمس بيانات الإنتاج.')
 page.get_by_role('button',name='إنشاء',exact=True).click()
 page.get_by_role('heading',name='مشروع اختبار معزول',exact=True).wait_for()
 page.reload(wait_until='networkidle')
 page.get_by_role('heading',name='مشروع اختبار معزول',exact=True).wait_for()
 print('Project creation and persistence: passed')
 page.get_by_role('link',name='طلبات الموافقة',exact=False).click()
 page.get_by_role('button',name='مراجعة واتخاذ القرار',exact=False).nth(1).click()
 page.get_by_role('button',name='موافق',exact=True).click()
 page.get_by_role('link',name='مكتبة الإنتاج',exact=True).click()
 page.get_by_role('button',name='قراءة المسودة',exact=False).first.wait_for()
 page.get_by_role('button',name='قراءة المسودة',exact=False).first.click()
 page.locator('.artifact-content').wait_for()
 assert 'template' in page.locator('.artifact-content').inner_text()
 page.get_by_role('button',name='إغلاق',exact=True).click()
 print('Draft approval and template artifact: passed')
 page.get_by_role('link',name='الإعدادات',exact=True).click()
 page.get_by_placeholder('+212600000000').fill('+212600000000')
 with page.expect_response(lambda r:'tarezo.command' in r.url and r.request.method=='POST') as saved:
  page.get_by_role('button',name='حفظ الإعدادات',exact=True).click()
 assert saved.value.status==200,saved.value.status
 with page.expect_download() as download:
  page.get_by_role('button',name='تصدير بياناتي',exact=True).click()
 downloaded=download.value.path()
 state=json.loads(Path(downloaded).read_text())
 assert state['settings']['ownerPhone']=='+212600000000'
 print('Settings persistence and JSON export: passed')
 page.get_by_role('button',name='إيقاف طارئ',exact=True).click()
 page.get_by_text('الإيقاف الطارئ مفعّل.',exact=True).wait_for()
 page.get_by_role('button',name='رفع الإيقاف',exact=True).first.click()
 page.get_by_text('الإيقاف الطارئ مفعّل.',exact=True).wait_for(state='hidden')
 print('Emergency stop controls: passed')
 page.goto(base+'/workflows?flow=flow-content',wait_until='networkidle')
 page.get_by_label('اسم المسار').wait_for()
 page.get_by_label('اسم المسار').fill('مسار اختبار معزول')
 page.get_by_role('button',name='حفظ',exact=True).click()
 page.get_by_text('الإصدار 2',exact=True).wait_for()
 with page.expect_response(lambda r:'tarezo.command' in r.url and r.request.method=='POST') as requested:
  page.get_by_role('button',name='طلب تشغيل',exact=True).click()
 assert requested.value.status==200,requested.value.status
 print('Workflow editor versioned save and approval request: passed')
 page.get_by_role('button',name='تبديل اللغة',exact=True).click()
 page.locator('.sidebar-nav a[href="/"]').filter(has_text='Overview').wait_for()
 page.wait_for_function("document.querySelectorAll('[data-sonner-toast]').length === 0")
 page.screenshot(path=str(out/'Tarezo-english.png'),full_page=True)
 assert page.locator('html').get_attribute('dir')=='ltr'
 page.locator('.language-btn').click()
 print('English locale and direction: passed')
 page.goto(base,wait_until='networkidle')
 page.set_viewport_size({'width':390,'height':844})
 page.wait_for_function("document.querySelector('.sidebar').getBoundingClientRect().left >= window.innerWidth")
 page.screenshot(path=str(out/'Tarezo-mobile.png'),full_page=True)
 assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), 'Mobile overflow'
 page.get_by_role('button',name='فتح القائمة',exact=True).click()
 page.get_by_role('link',name='المشاريع',exact=True).click()
 page.get_by_role('heading',name='مشاريعك، من الفكرة إلى الأثر.').wait_for()
 print('Mobile layout and navigation: passed')
 assert not errors,errors
 outside=browser.new_context(extra_http_headers={'Authorization':'Bearer '+outsider})
 response=outside.request.get(base+'/api/trpc/tarezo.workspace')
 assert response.status==403,response.status
 anon=browser.new_context()
 response=anon.request.get(base+'/api/trpc/tarezo.workspace')
 assert response.status==401,response.status
 print('Outsider and anonymous access denied: passed')
 browser.close()
print('Isolated UI checks completed')
