# Page reference string
pages = [1, 2, 3, 4, 2, 1, 5, 6, 2, 1, 2, 3, 7, 6, 3, 2, 1, 2, 3, 6]
frames = 3


# LRU Algorithm
def lru_page_faults(pages, frames):
    memory = []
    faults = 0

    for page in pages:
        if page not in memory:
            faults += 1
            if len(memory) < frames:
                memory.append(page)
            else:
                memory.pop(0)
                memory.append(page)
        else:
            memory.remove(page)
            memory.append(page)

    return faults


# Optimal Algorithm
def optimal_page_faults(pages, frames):
    memory = []
    faults = 0

    for i in range(len(pages)):
        page = pages[i]

        if page not in memory:
            faults += 1

            if len(memory) < frames:
                memory.append(page)
            else:
                future = pages[i + 1:]
                index_list = []

                for m in memory:
                    if m in future:
                        index_list.append(future.index(m))
                    else:
                        index_list.append(float('inf'))

                replace_index = index_list.index(max(index_list))
                memory[replace_index] = page

    return faults


print("LRU Page Faults =", lru_page_faults(pages, frames))
print("Optimal Page Faults =", optimal_page_faults(pages, frames))