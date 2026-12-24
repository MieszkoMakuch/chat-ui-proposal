import pandas as pd
d = pd.read_csv('/mnt/data/survey_autumn.csv')
d = d.drop_duplicates().dropna(subset=['overall'])
d.to_csv('/mnt/data/data/answers_clean.csv', index=False)
print(len(d), 'answers kept')
