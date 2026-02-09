/* =========================
   갤러리 페이지 기능
   ========================= */

document.addEventListener('DOMContentLoaded', function() {
	
	// 필터 기능
	const filterBtns = document.querySelectorAll('.filter-btn');
	const galleryItems = document.querySelectorAll('.gallery-item');
	
	filterBtns.forEach(btn => {
		btn.addEventListener('click', function() {
			// 활성 버튼 변경
			filterBtns.forEach(b => b.classList.remove('active'));
			this.classList.add('active');
			
			// 필터링
			const filter = this.getAttribute('data-filter');
			
			galleryItems.forEach(item => {
				if (filter === 'all' || item.getAttribute('data-category') === filter) {
					item.style.display = 'block';
					item.style.animation = 'fadeIn 0.5s ease';
				} else {
					item.style.display = 'none';
				}
			});
		});
	});
	
	// 더 보기 버튼 기능
	const loadMoreBtn = document.getElementById('loadMoreBtn');
	if (loadMoreBtn) {
		loadMoreBtn.addEventListener('click', function() {
			// 여기에 더 많은 이미지를 로드하는 로직을 추가할 수 있습니다
			alert('더 많은 이미지를 로드하는 기능은 추후 구현 예정입니다.');
		});
	}
	
	// 라이트박스 닫기
	const closeLightbox = document.querySelector('.close-lightbox');
	if (closeLightbox) {
		closeLightbox.addEventListener('click', function() {
			document.getElementById('lightbox').style.display = 'none';
		});
	}
	
	// 비디오 모달 닫기
	const closeVideo = document.querySelector('.close-video');
	if (closeVideo) {
		closeVideo.addEventListener('click', function() {
			document.getElementById('videoModal').style.display = 'none';
			const video = document.getElementById('videoPlayer');
			if (video) {
				video.pause();
			}
		});
	}
	
	// ESC 키로 모달 닫기
	document.addEventListener('keydown', function(e) {
		if (e.key === 'Escape') {
			document.getElementById('lightbox').style.display = 'none';
			document.getElementById('videoModal').style.display = 'none';
			const video = document.getElementById('videoPlayer');
			if (video) {
				video.pause();
			}
		}
	});
	
	// 모달 외부 클릭으로 닫기
	document.getElementById('lightbox').addEventListener('click', function(e) {
		if (e.target === this) {
			this.style.display = 'none';
		}
	});
	
	document.getElementById('videoModal').addEventListener('click', function(e) {
		if (e.target === this) {
			this.style.display = 'none';
			const video = document.getElementById('videoPlayer');
			if (video) {
				video.pause();
			}
		}
	});
	
	// 이미지 로딩 애니메이션
	const observerOptions = {
		threshold: 0.1,
		rootMargin: '0px 0px -50px 0px'
	};
	
	const observer = new IntersectionObserver(function(entries) {
		entries.forEach(entry => {
			if (entry.isIntersecting) {
				entry.target.style.opacity = '1';
				entry.target.style.transform = 'translateY(0)';
			}
		});
	}, observerOptions);
	
	galleryItems.forEach(item => {
		item.style.opacity = '0';
		item.style.transform = 'translateY(20px)';
		item.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
		observer.observe(item);
	});
});

/* =========================
   전역 함수들
   ========================= */

// 라이트박스 열기
function openLightbox(imageSrc, title) {
	const lightbox = document.getElementById('lightbox');
	const lightboxImg = document.getElementById('lightbox-img');
	const lightboxTitle = document.getElementById('lightbox-title');
	
	lightboxImg.src = imageSrc;
	lightboxTitle.textContent = title;
	lightbox.style.display = 'block';
}

// 비디오 모달 열기
function openVideoModal(videoSrc, title) {
	const videoModal = document.getElementById('videoModal');
	const videoPlayer = document.getElementById('videoPlayer');
	const videoTitle = document.getElementById('video-title');
	
	videoPlayer.src = videoSrc;
	videoTitle.textContent = title;
	videoModal.style.display = 'block';
	
	// 비디오 로드 후 자동 재생
	videoPlayer.addEventListener('loadeddata', function() {
		videoPlayer.play();
	}, { once: true });
}

// CSS 애니메이션 추가
const style = document.createElement('style');
style.textContent = `
	@keyframes fadeIn {
		from {
			opacity: 0;
			transform: translateY(20px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}
	
	.gallery-item {
		animation: fadeIn 0.5s ease;
	}
`;
document.head.appendChild(style);
