// Pure game rules shared by the browser and the Android WebView.
#[no_mangle]
pub extern "C" fn size(mode: i32, english: i32) -> i32 {
    if mode == 0 { 28 - english * 2 } else {
        if mode == 2 { 15 } else {
            if mode == 3 { 22 } else { 11 }
        }
    }
}

#[no_mangle]
pub extern "C" fn advance(mode: i32, index: i32, english: i32) -> i32 {
    if index + 1 < size(mode, english) { index + 1 } else {
        if mode == 1 { 1 } else { 0 }
    }
}

#[no_mangle]
pub extern "C" fn distractor(index: i32, offset: i32, english: i32) -> i32 {
    (index + 1 + offset % (size(0, english) - 1)) % size(0, english)
}

#[no_mangle]
pub extern "C" fn count_item(total: i32, goal: i32, used: i32) -> i32 {
    if used == 1 { total } else {
        if total < goal { total + 1 } else { total }
    }
}

#[no_mangle]
pub extern "C" fn result(mode: i32, goal: i32, total: i32, correct: i32) -> i32 {
    if mode == 1 {
        if total == goal { 1 } else { 0 }
    } else { correct }
}

#[no_mangle]
pub extern "C" fn round_after(turn: i32) -> i32 { (turn + 1) % 3 }

#[no_mangle]
pub extern "C" fn number_clip(n: i32, english: i32) -> i32 {
    if english == 1 { n } else { n + 4 }
}

#[no_mangle]
pub extern "C" fn activity_clip(mode: i32, index: i32) -> i32 {
    if index < 6 { index + 1 + (mode - 2) * 6 } else {
        if mode == 2 { index - 4 } else { index + 5 }
    }
}

#[no_mangle]
pub extern "C" fn picture(index: i32, realistic: i32) -> i32 {
    index + realistic * 125
}

// Percentage is based only on unique colored pixels inside the target.
#[no_mangle]
pub extern "C" fn writing_complete(colored: i32, target: i32) -> i32 {
    if target < 1 { 0 } else {
        if colored * 100 < target * 70 { 0 } else { 1 }
    }
}

// Configurable percentage; the legacy export retains its 70 percent default.
#[no_mangle]
pub extern "C" fn writing_complete_at(colored: i32, target: i32, percent: i32) -> i32 {
    if target < 1 { 0 } else {
        if percent < 1 { 0 } else {
            if 100 < percent { 0 } else {
                if colored * 100 < target * percent { 0 } else { 1 }
            }
        }
    }
}
