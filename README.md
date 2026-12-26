# Today I Learned
Astro를 기반으로, [TILLOG](https://tillog.netlify.app/)를 오픈했습니다!(`release` 브랜치에서 관리)

새로 공부한 내용을 토픽 단위로 Markdown을 활용하여 정리하고 있습니다.  
여러 주제를 하나의 문서로 다루기 보다는, 하나의 개념만 하나의 문서로 컴팩트하게 짧은 호흡으로 다루는 것을 지향합니다.  

잘못된 내용이 있다면 [Pull Request](https://github.com/HyunSangHan/TIL/pulls)로 고쳐주시거나 혹은 [Issue](https://github.com/HyunSangHan/TIL/issues)를 통해 알려주시면 감사하겠습니다!  
**간단한 오타에 대한 수정이라도 기여는 늘 환영합니다.**  

[기여 안내 >](https://github.com/HyunSangHan/TIL/blob/master/CONTRIBUTING.md)

## 개발

Node.js 22.23.4 이상이 필요합니다.

```sh
npm install
npm run dev    # http://localhost:4321
npm run build  # dist/
```

한국어 글은 `content/posts/`, 영어 글은 같은 파일 이름으로 `content/posts/en/`에 둡니다.

## 글 쓰기

- **웹:** https://tillog.netlify.app/admin/ 에서 GitHub으로 로그인합니다. 저장하면 `release` 브랜치에 커밋되고 Netlify가 배포합니다.
- **로컬:** `npm run dev`를 실행한 뒤 Chrome으로 http://localhost:4321/admin/ 을 열고 "로컬 저장소로 작업"을 누릅니다. 로그인 없이 이 폴더의 파일을 바로 고칩니다.

편집기 설정은 `public/admin/config.yml`에 있습니다.
