// 첫 그림의 제목은 그림 속 글이라 언어마다 그림이 따로 있다. 그림 바로 뒤에서 불러 그리기 전에 바꾼다
if(document.documentElement.lang=='ja'){const p=document.querySelector('#splash picture');p.querySelector('source').srcset='art/splash_w_ja.webp';p.querySelector('img').src='art/splash_ja.webp'}
