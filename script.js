// Ждем полной загрузки DOM и всех ресурсов перед выполнением скрипта
$(window).on('load', function() {

    // Функция инициализации галереи
    function initGallery($container) {
        const $gallery = $container.find('.gallery');
        const $images = $gallery.find('img');
        const $prevBtn = $container.find('.prev-btn');
        const $nextBtn = $container.find('.next-btn');

        // Основная функция для обновления состояния кнопок
        function updateNavButtons() {
            if ($images.length === 0) return;

            const scrollLeft = $gallery.scrollLeft();
            const galleryWidth = $gallery.width();

            // Определяем общую ширину всех изображений
            let totalWidth = 0;
            $images.each(function() {
                totalWidth += $(this).outerWidth(true); // включая margin
            });

            // Кнопка "назад" активна, если прокрутка > 0
            if (scrollLeft > 0) {
                $prevBtn.removeClass('disabled');
            } else {
                $prevBtn.addClass('disabled');
            }

            // Кнопка "вперёд" активна, если можно прокрутить дальше
            if (scrollLeft < totalWidth - galleryWidth) {
                $nextBtn.removeClass('disabled');
            } else {
                $nextBtn.addClass('disabled');
            }
        }

        // Прокручиваем влево на ширину одного изображения
        function scrollToPrev() {
            if ($prevBtn.hasClass('disabled')) return;

            const currentScroll = $gallery.scrollLeft();
            const step = $images.first().outerWidth(true); // Ширина одного изображения
            
            let newScroll = Math.max(0, currentScroll - step);
            
            $gallery.animate({
                scrollLeft: newScroll
            }, 300, function() {
                updateNavButtons();
            });
        }

        // Прокручиваем вправо на ширину одного изображения
        function scrollToNext() {
            if ($nextBtn.hasClass('disabled')) return;

            const currentScroll = $gallery.scrollLeft();
            const step = $images.first().outerWidth(true); // Ширина одного изображения
            
            // Определяем общую ширину всех изображений
            let totalWidth = 0;
            $images.each(function() {
                totalWidth += $(this).outerWidth(true);
            });
            
            const galleryWidth = $gallery.width();
            const maxScroll = Math.max(0, totalWidth - galleryWidth);
            
            let newScroll = Math.min(currentScroll + step, maxScroll);
            
            $gallery.animate({
                scrollLeft: newScroll
            }, 300, function() {
                updateNavButtons();
            });
        }

        // Обработчики кликов
        $prevBtn.on('click', scrollToPrev);
        $nextBtn.on('click', scrollToNext);

        // Обработчик клика по изображению
        $images.on('click', function() {
            const largeSrc = $(this).data('large');
            if (!largeSrc) return;

            const $lightbox = $('.lightbox');
            const $lightboxImg = $lightbox.find('.lightbox-img');
            $lightboxImg.attr('src', largeSrc);

            $lightbox.data('gallery', $gallery);
            const $clickableImages = $gallery.find('img[data-large]');
            const clickableIndex = $clickableImages.index(this);
            $lightbox.data('clickable-index', clickableIndex);

            $lightbox.addClass('active');
        });

        // Инициализация: сбрасываем прокрутку в начало и обновляем кнопки
        $gallery.scrollLeft(0);
        setTimeout(updateNavButtons, 100);

        // Обновляем состояние кнопок при прокрутке
        $gallery.on('scroll', updateNavButtons);

        // Обновляем состояние кнопок при изменении размера окна
        $(window).on('resize', function() {
            setTimeout(updateNavButtons, 100);
        });
    }

    // Инициализируем все галереи
    $('.gallery-container').each(function() {
        initGallery($(this));
    });

    // Обработчики для оверлея
    $('.close-btn').on('click', function() {
        $('.lightbox').removeClass('active');
    });

    $('.lightbox').on('click', function(e) {
        if (e.target === this) {
            $(this).removeClass('active');
        }
    });

    $('.prev-lightbox').on('click', function() {
        changeLightboxImage(-1);
    });

    $('.next-lightbox').on('click', function() {
        changeLightboxImage(1);
    });

    function changeLightboxImage(direction) {
        const $lightbox = $('.lightbox');
        const $gallery = $lightbox.data('gallery');
        if (!$gallery || $gallery.length === 0) return;

        const $clickableImages = $gallery.find('img[data-large]');
        const currentClickIdx = $lightbox.data('clickable-index');
        
        if (currentClickIdx === undefined || currentClickIdx === -1) return;

        let newClickIdx = currentClickIdx + direction;
        newClickIdx = Math.max(0, Math.min(newClickIdx, $clickableImages.length - 1));

        const $newImage = $clickableImages.eq(newClickIdx);

        if ($newImage.length && $newImage.data('large')) {
            const newSrc = $newImage.data('large');
            $('.lightbox-img').attr('src', newSrc);
            $lightbox.data('clickable-index', newClickIdx);
        }
    }

});