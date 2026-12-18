$(function () {
    $('.btn-number').click(function (e) {
        e.preventDefault();

        var fieldName = $(this).attr('data-field');
        var type = $(this).attr('data-type');
        var $input = $("input[name='" + fieldName + "']");
        var currentVal = parseInt($input.val());
        var min = parseInt($input.attr('min')) || 1;
        var max = parseInt($input.attr('max')) || 10;
        var $button = $(this);

        if (!isNaN(currentVal)) {
            if (type === 'minus') {
                if (currentVal > min) {
                    $input.val(currentVal - 1).change();
                }
                if (parseInt($input.val()) <= min) {
                    $button.attr('disabled', true);
                }
                $input.closest('.input-group, p, div').find('[data-type="plus"]').attr('disabled', false);
            } else if (type === 'plus') {
                if (currentVal < max) {
                    $input.val(currentVal + 1).change();
                }
                if (parseInt($input.val()) >= max) {
                    $button.attr('disabled', true);
                }
                $input.closest('.input-group, p, div').find('[data-type="minus"]').attr('disabled', false);
            }
        } else {
            $input.val(min);
        }
    });

    $('.btn-number').each(function () {
        var fieldName = $(this).attr('data-field');
        var type = $(this).attr('data-type');
        var $input = $("input[name='" + fieldName + "']");
        var currentVal = parseInt($input.val());
        var min = parseInt($input.attr('min')) || 1;
        var max = parseInt($input.attr('max')) || 10;
        if (type === 'minus' && currentVal <= min) {
            $(this).attr('disabled', true);
        }
        if (type === 'plus' && currentVal >= max) {
            $(this).attr('disabled', true);
        }
    });
});
