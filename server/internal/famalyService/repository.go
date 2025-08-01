package famalyService

import "gorm.io/gorm"

type FamalyRepository interface {
	CreateFamaly(fam *FamilyMember) error
	GetAllFamaly() ([]FamilyMember, error)
	GetFamaly(id string) (*FamilyMember, error)
	UpdateFamaly(fam *FamilyMember) error
	DeleteFamaly(id string) error
	DeleteAllFamaly() error // Новая функция

	// Функции для работы со связями
	CreateRelationship(rel *FamilyRelationship) error
	GetRelationships(memberID string) ([]FamilyRelationship, error)
	DeleteRelationship(id string) error
}

type famalyRepository struct {
	db *gorm.DB
}

func NewFamalyRepository(db *gorm.DB) FamalyRepository {
	return &famalyRepository{db: db}
}

// CreateFamaly implements FamalyRepository.
func (f *famalyRepository) CreateFamaly(fam *FamilyMember) error {
	return f.db.Create(fam).Error
}

// DeleteFamaly implements FamalyRepository.
func (f *famalyRepository) DeleteFamaly(id string) error {
	// Сначала очищаем все ссылки на удаляемого члена семьи
	err := f.db.Model(&FamilyMember{}).
		Where("mother_id = ? OR father_id = ? OR spouse_id = ?", id, id, id).
		Updates(map[string]interface{}{
			"mother_id": nil,
			"father_id": nil,
			"spouse_id": nil,
		}).Error

	if err != nil {
		return err
	}

	// Теперь удаляем самого члена семьи
	return f.db.Delete(&FamilyMember{}, id).Error
}

// GetAllFamaly implements FamalyRepository.
func (f *famalyRepository) GetAllFamaly() ([]FamilyMember, error) {
	var famaly []FamilyMember
	err := f.db.Find(&famaly).Error
	return famaly, err
}

// GetFamaly implements FamalyRepository.
func (f *famalyRepository) GetFamaly(id string) (*FamilyMember, error) {
	var family FamilyMember
	err := f.db.Where("id = ?", id).First(&family).Error
	return &family, err
}

// UpdateFamaly implements FamalyRepository.
func (f *famalyRepository) UpdateFamaly(fam *FamilyMember) error {
	return f.db.Save(fam).Error
}

// DeleteAllFamaly implements FamalyRepository.
func (f *famalyRepository) DeleteAllFamaly() error {
	// Сначала удаляем все связи из таблицы family_relationships
	err := f.db.Where("1 = 1").Delete(&FamilyRelationship{}).Error
	if err != nil {
		return err
	}

	// Затем удаляем всех членов семьи
	return f.db.Where("1 = 1").Delete(&FamilyMember{}).Error
}

// CreateRelationship implements FamalyRepository.
func (f *famalyRepository) CreateRelationship(rel *FamilyRelationship) error {
	return f.db.Create(rel).Error
}

// GetRelationships implements FamalyRepository.
func (f *famalyRepository) GetRelationships(memberID string) ([]FamilyRelationship, error) {
	var relationships []FamilyRelationship
	err := f.db.Where("member_id = ?", memberID).Find(&relationships).Error
	return relationships, err
}

// DeleteRelationship implements FamalyRepository.
func (f *famalyRepository) DeleteRelationship(id string) error {
	return f.db.Delete(&FamilyRelationship{}, id).Error
}
