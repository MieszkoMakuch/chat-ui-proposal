import pandas as pd, matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
plt.rcParams.update({'font.size': 11, 'axes.spines.top': False, 'axes.spines.right': False})
d = pd.read_csv('/mnt/data/data/answers_clean.csv')
def bars(column, title, name, flip):
    m = d.groupby('course')[column].mean().sort_values()
    f, a = plt.subplots(figsize=(7, 3))
    b = a.barh(m.index, m, color='#44688c') if flip else a.bar(m.index, m, color='#44688c')
    a.bar_label(b, fmt='%.1f', padding=4)
    a.set_title(title, loc='left')
    f.tight_layout(); f.savefig('/mnt/data/charts/' + name, dpi=140)
bars('overall', 'Overall rating, 1 to 5', 'rating_by_course.png', True)
bars('hours_per_week', 'Hours of work a week', 'hours_by_course.png', True)
print('charts saved')
